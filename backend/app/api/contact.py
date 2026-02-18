from fastapi import APIRouter, HTTPException, status

from app.models.schemas import ContactRequest, ContactResponse

router = APIRouter()


@router.post("", response_model=ContactResponse)
async def contact_lawyer(request: ContactRequest):
    """Send a consultation email to a lawyer."""
    # TODO: Implement with email service + rate limiting
    raise HTTPException(
        status_code=status.HTTP_501_NOT_IMPLEMENTED,
        detail="Contact feature not yet implemented",
    )


@router.get("/history")
async def get_contact_history():
    """Get current user's contact history."""
    # TODO: Implement with auth + database
    raise HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Not authenticated",
    )
