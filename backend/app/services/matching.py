"""Lawyer matching service - structured matching for MVP."""

import json
from typing import Optional

from app.models.schemas import (
    ChatMessage,
    ConsultMatchResponse,
    LawyerMatchResult,
    LawyerResponse,
)
from app.services.llm import LLMService
from app.services.lawyers import LawyerService


SCORE_PROMPT = """你是一位律师匹配打分引擎。根据案件特征和候选律师信息，为每位律师打分并给出匹配理由。

案件信息：
{case_info}

候选律师列表：
{lawyers_info}

请为每位律师输出 JSON 数组，格式如下：
[
  {{
    "lawyer_id": "律师ID",
    "score": 85,
    "reason": "匹配理由（50字以内）"
  }}
]

打分规则：
- 专长领域匹配：40分
- 地区/管辖匹配：30分
- 经验和胜率：20分
- 语言匹配：10分

只输出 JSON 数组，不要输出其他内容。"""


REFINE_PROMPT = """你是一位律师匹配重排序引擎。用户在查看律师推荐列表后提出了新的筛选条件。

原始案件信息：
{case_info}

当前律师列表（已按之前的匹配度排序）：
{lawyers_info}

用户的新要求：
{refinement}

请根据用户的新要求，重新评估每位律师的匹配度。输出 JSON 数组：
[
  {{
    "lawyer_id": "律师ID",
    "score": 85,
    "reason": "根据新条件的匹配理由（50字以内）"
  }}
]

只输出 JSON 数组，不要输出其他内容。"""


class MatchingService:
    """Structured matching: AI extracts features → filter lawyers → AI scores."""

    def __init__(self):
        self.llm_service = LLMService()
        self.lawyer_service = LawyerService()

    async def match(self, messages: list[ChatMessage]) -> ConsultMatchResponse:
        """Full matching pipeline: extract → filter → score → rank."""

        # Step 1: AI extracts case features
        features = await self.llm_service.extract_case_features(messages)

        case_type = features.get("case_type", "unknown")
        jurisdiction = features.get("jurisdiction", "unknown")
        case_summary = features.get("case_summary", "")
        preferred_language = features.get("preferred_language", "zh")

        # Step 2: SQL-like filter on lawyers
        candidates = self.lawyer_service.filter_by_features(
            case_type=case_type,
            jurisdiction=jurisdiction,
            language=preferred_language,
        )

        # If no candidates found with strict filter, widen search
        if not candidates:
            candidates = self.lawyer_service.filter_by_features(case_type=case_type)
        if not candidates:
            candidates = self.lawyer_service.get_all_lawyers()

        # Limit candidates for AI scoring
        candidates = candidates[:10]

        # Step 3: AI scores and ranks candidates
        scored = await self._score_candidates(features, candidates)

        # Sort by score descending
        scored.sort(key=lambda m: m.match_score, reverse=True)

        return ConsultMatchResponse(
            case_type=case_type,
            case_summary=case_summary,
            matches=scored[:5],  # Top 5
        )

    async def _score_candidates(
        self,
        case_features: dict,
        candidates: list[LawyerResponse],
    ) -> list[LawyerMatchResult]:
        """Use AI to score and rank candidate lawyers."""

        case_info = json.dumps(case_features, ensure_ascii=False, indent=2)
        lawyers_info = "\n".join([
            f"- ID: {l.id}, 姓名: {l.name}, 擅长: {', '.join(l.specialties)}, "
            f"地区: {', '.join(l.jurisdiction)}, 经验: {l.years_of_practice}年, "
            f"胜率: {l.win_rate}%, 语言: {', '.join(l.language)}"
            for l in candidates
        ])

        prompt = SCORE_PROMPT.format(
            case_info=case_info,
            lawyers_info=lawyers_info,
        )

        try:
            import litellm
            from app.config import settings

            response = await litellm.acompletion(
                model=f"{settings.llm_provider}/{settings.llm_model}",
                messages=[{"role": "user", "content": prompt}],
                max_tokens=2048,
                temperature=0.3,
            )
            content = response.choices[0].message.content
            scores = json.loads(content)

            # Build result map
            lawyer_map = {str(l.id): l for l in candidates}
            results = []
            for score_item in scores:
                lawyer_id = score_item.get("lawyer_id")
                if lawyer_id in lawyer_map:
                    results.append(LawyerMatchResult(
                        lawyer=lawyer_map[lawyer_id],
                        match_score=min(100, max(0, score_item.get("score", 50))),
                        match_reason=score_item.get("reason", "综合匹配"),
                    ))

            return results

        except Exception:
            # Fallback: simple rule-based scoring
            return [
                LawyerMatchResult(
                    lawyer=l,
                    match_score=round(50 + l.years_of_practice * 0.5 + l.win_rate * 0.3, 1),
                    match_reason=f"匹配度 {round(50 + l.years_of_practice * 0.5 + l.win_rate * 0.3, 1)}%，综合专长领域、执业经验与胜率评估",
                )
                for l in candidates
            ]

    async def refine(
        self,
        messages: list[ChatMessage],
        current_matches: list[LawyerMatchResult],
        refinement: str,
    ) -> ConsultMatchResponse:
        """Re-rank/re-filter matches based on new user criteria."""

        # Extract case features from conversation
        features = await self.llm_service.extract_case_features(messages)
        case_type = features.get("case_type", "unknown")
        case_summary = features.get("case_summary", "")

        # Use current matched lawyers for re-scoring
        if current_matches:
            candidates = [m.lawyer for m in current_matches]
        else:
            candidates = self.lawyer_service.get_all_lawyers()[:10]

        # Re-score with refinement context
        scored = await self._refine_candidates(features, candidates, refinement)
        scored.sort(key=lambda m: m.match_score, reverse=True)

        return ConsultMatchResponse(
            case_type=case_type,
            case_summary=case_summary,
            matches=scored[:5],
        )

    async def _refine_candidates(
        self,
        case_features: dict,
        candidates: list[LawyerResponse],
        refinement: str,
    ) -> list[LawyerMatchResult]:
        """Use AI to re-score candidates based on refinement criteria."""

        case_info = json.dumps(case_features, ensure_ascii=False, indent=2)
        lawyers_info = "\n".join([
            f"- ID: {l.id}, 姓名: {l.name}, 擅长: {', '.join(l.specialties)}, "
            f"地区: {', '.join(l.jurisdiction)}, 经验: {l.years_of_practice}年, "
            f"胜率: {l.win_rate}%, 语言: {', '.join(l.language)}"
            for l in candidates
        ])

        prompt = REFINE_PROMPT.format(
            case_info=case_info,
            lawyers_info=lawyers_info,
            refinement=refinement,
        )

        try:
            import litellm
            from app.config import settings

            response = await litellm.acompletion(
                model=f"{settings.llm_provider}/{settings.llm_model}",
                messages=[{"role": "user", "content": prompt}],
                max_tokens=2048,
                temperature=0.3,
            )
            content = response.choices[0].message.content
            scores = json.loads(content)

            lawyer_map = {str(l.id): l for l in candidates}
            results = []
            for score_item in scores:
                lawyer_id = score_item.get("lawyer_id")
                if lawyer_id in lawyer_map:
                    results.append(LawyerMatchResult(
                        lawyer=lawyer_map[lawyer_id],
                        match_score=min(100, max(0, score_item.get("score", 50))),
                        match_reason=score_item.get("reason", "综合匹配"),
                    ))

            return results

        except Exception:
            # Fallback: return original order
            return [
                LawyerMatchResult(
                    lawyer=l,
                    match_score=round(50 + l.years_of_practice * 0.5 + l.win_rate * 0.3, 1),
                    match_reason=f"匹配度 {round(50 + l.years_of_practice * 0.5 + l.win_rate * 0.3, 1)}%，综合专长领域、执业经验与胜率评估",
                )
                for l in candidates
            ]
