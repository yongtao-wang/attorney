"""LLM unified calling layer - provider-agnostic via LiteLLM."""

import json
from typing import AsyncGenerator

import litellm

from app.config import settings
from app.models.schemas import ChatMessage

# System prompt: AI 只做匹配助手，不提供法律建议
SYSTEM_PROMPT = """你是一位专业的法律需求分析助手（不是律师），你的职责是：

1. 理解用户描述的法律问题
2. 通过提问收集关键信息（案件类型、地区、涉及金额、紧急程度等）
3. 分析案件特征，为后续律师匹配提供结构化信息

重要规则：
- 你绝不提供任何法律建议或法律意见
- 你不是律师，不能替代律师的专业判断
- 你的回答应该简洁、专业、友好
- 如果用户信息不够完整，你应该追问 1-3 个关键问题
- 当你有足够信息时，告诉用户你已准备好为他们匹配律师
- 支持中文和英文对话，根据用户语言自动切换

你需要关注的案件维度：
- 案件类型：民事、刑事、商事、知识产权、劳动、婚姻家庭、房产、交通事故等
- 地区/管辖：中国（具体省份/城市）或美国（具体州）
- 紧急程度：是否有时效限制
- 涉及金额：如适用
- 当事人身份：个人 vs 企业"""

MATCH_SYSTEM_PROMPT = """你是一位专业的律师匹配分析引擎。根据对话内容，你需要提取案件特征并对候选律师进行匹配打分。

请严格输出以下 JSON 格式，不要输出其他内容：
{
  "case_type": "案件类型",
  "case_summary": "案情摘要（100字以内）",
  "jurisdiction": "涉及地区",
  "urgency": "high/medium/low",
  "features": ["特征1", "特征2"],
  "preferred_language": "zh/en"
}"""


class LLMService:
    """Unified LLM calling layer supporting multiple providers via LiteLLM."""

    def __init__(self):
        self.model = f"{settings.llm_provider}/{settings.llm_model}"
        if settings.llm_api_key:
            litellm.api_key = settings.llm_api_key
        if settings.llm_base_url:
            litellm.api_base = settings.llm_base_url

        # Disable LiteLLM telemetry
        litellm.telemetry = False

    def _build_messages(
        self,
        message: str,
        history: list[ChatMessage],
        system_prompt: str = SYSTEM_PROMPT,
    ) -> list[dict]:
        """Build message list for LLM API call."""
        messages = [{"role": "system", "content": system_prompt}]
        for msg in history:
            messages.append({"role": msg.role, "content": msg.content})
        messages.append({"role": "user", "content": message})
        return messages

    async def chat_stream(
        self,
        message: str,
        history: list[ChatMessage],
    ) -> AsyncGenerator[str, None]:
        """Stream chat response from LLM."""
        messages = self._build_messages(message, history)
        try:
            response = await litellm.acompletion(
                model=self.model,
                messages=messages,
                max_tokens=settings.llm_max_tokens,
                temperature=settings.llm_temperature,
                stream=True,
            )
            async for chunk in response:
                delta = chunk.choices[0].delta
                if delta.content:
                    yield delta.content
        except Exception as e:
            yield f"\n\n[错误：AI 服务暂时不可用，请稍后重试。({type(e).__name__})]"

    async def extract_case_features(
        self,
        messages: list[ChatMessage],
    ) -> dict:
        """Extract structured case features from conversation for matching."""
        conversation = "\n".join(
            [f"{msg.role}: {msg.content}" for msg in messages]
        )

        llm_messages = [
            {"role": "system", "content": MATCH_SYSTEM_PROMPT},
            {"role": "user", "content": f"请分析以下对话并提取案件特征：\n\n{conversation}"},
        ]

        try:
            response = await litellm.acompletion(
                model=self.model,
                messages=llm_messages,
                max_tokens=1024,
                temperature=0.3,
            )
            content = response.choices[0].message.content
            return json.loads(content)
        except (json.JSONDecodeError, Exception):
            return {
                "case_type": "unknown",
                "case_summary": "无法解析案件信息",
                "jurisdiction": "unknown",
                "urgency": "medium",
                "features": [],
                "preferred_language": "zh",
            }
