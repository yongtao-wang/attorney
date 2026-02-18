from fastapi import APIRouter, Query
from typing import Optional

from app.models.schemas import LawyerResponse, LawyerListResponse
from app.services.lawyers import LawyerService

router = APIRouter()
lawyer_service = LawyerService()


@router.get("", response_model=LawyerListResponse)
async def list_lawyers(
    specialty: Optional[str] = Query(None, description="Filter by practice area"),
    jurisdiction: Optional[str] = Query(None, description="Filter by jurisdiction"),
    language: Optional[str] = Query(None, description="Filter by language"),
    page: int = Query(1, ge=1, description="Page number"),
    page_size: int = Query(10, ge=1, le=50, description="Page size"),
    sort_by: str = Query("relevance", description="Sort field"),
):
    """List lawyers with optional filters and pagination."""
    return lawyer_service.search_lawyers(
        specialty=specialty,
        jurisdiction=jurisdiction,
        language=language,
        page=page,
        page_size=page_size,
        sort_by=sort_by,
    )


@router.get("/{lawyer_id}", response_model=LawyerResponse)
async def get_lawyer(lawyer_id: str):
    """Get lawyer details by ID."""
    lawyer = lawyer_service.get_lawyer_by_id(lawyer_id)
    if not lawyer:
        from fastapi import HTTPException, status

        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Lawyer not found",
        )
    return lawyer
