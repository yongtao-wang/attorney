from fastapi import APIRouter
from fastapi.responses import StreamingResponse

from app.models.schemas import ConsultRequest, ConsultMatchRequest, ConsultMatchResponse, ConsultRefineRequest
from app.services.llm import LLMService
from app.services.matching import MatchingService

router = APIRouter()
llm_service = LLMService()
matching_service = MatchingService()


@router.post("")
async def consult(request: ConsultRequest):
    """Send a message and get AI response via SSE streaming."""

    async def event_stream():
        async for chunk in llm_service.chat_stream(
            message=request.message,
            history=request.history,
        ):
            yield f"data: {chunk}\n\n"
        yield "data: [DONE]\n\n"

    return StreamingResponse(
        event_stream(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
        },
    )


@router.post("/match", response_model=ConsultMatchResponse)
async def match_lawyers(request: ConsultMatchRequest):
    """Trigger lawyer matching based on conversation."""
    result = await matching_service.match(request.messages)
    return result


@router.post("/refine", response_model=ConsultMatchResponse)
async def refine_match(request: ConsultRefineRequest):
    """Re-filter/re-rank matched lawyers based on new conversation context.
    
    This is called when the user provides additional criteria in the 
    split-screen chat (e.g. 'I want a more experienced lawyer').
    """
    result = await matching_service.refine(
        messages=request.messages,
        current_matches=request.current_matches,
        refinement=request.refinement,
    )
    return result
