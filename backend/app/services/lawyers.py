"""Lawyer data service - handles mock data and search."""

import json
from pathlib import Path
from typing import Optional
from uuid import UUID

from app.models.schemas import LawyerResponse, LawyerListResponse, BarAdmission

MOCK_DATA_PATH = Path(__file__).parent.parent.parent / "mock_data" / "lawyers.json"


class LawyerService:
    """Service for lawyer data operations. Uses mock data for MVP."""

    def __init__(self):
        self._lawyers: list[dict] = []
        self._load_mock_data()

    def _load_mock_data(self):
        """Load mock lawyer data from JSON file."""
        if MOCK_DATA_PATH.exists():
            with open(MOCK_DATA_PATH, "r", encoding="utf-8") as f:
                self._lawyers = json.load(f)
        else:
            self._lawyers = []

    def get_all_lawyers(self) -> list[LawyerResponse]:
        """Get all lawyers."""
        return [LawyerResponse(**lawyer) for lawyer in self._lawyers]

    def get_lawyer_by_id(self, lawyer_id: str) -> Optional[LawyerResponse]:
        """Get a single lawyer by ID."""
        for lawyer in self._lawyers:
            if str(lawyer["id"]) == lawyer_id:
                return LawyerResponse(**lawyer)
        return None

    def search_lawyers(
        self,
        specialty: Optional[str] = None,
        jurisdiction: Optional[str] = None,
        language: Optional[str] = None,
        page: int = 1,
        page_size: int = 10,
        sort_by: str = "relevance",
    ) -> LawyerListResponse:
        """Search and filter lawyers with pagination."""
        filtered = self._lawyers.copy()

        # Apply filters
        if specialty:
            filtered = [
                l for l in filtered
                if any(specialty.lower() in s.lower() for s in l.get("specialties", []))
            ]
        if jurisdiction:
            filtered = [
                l for l in filtered
                if any(jurisdiction.lower() in j.lower() for j in l.get("jurisdiction", []))
            ]
        if language:
            filtered = [
                l for l in filtered
                if any(language.lower() in lang.lower() for lang in l.get("language", []))
            ]

        # Sort
        if sort_by == "experience":
            filtered.sort(key=lambda l: l.get("years_of_practice", 0), reverse=True)
        elif sort_by == "win_rate":
            filtered.sort(key=lambda l: l.get("win_rate", 0), reverse=True)

        # Paginate
        total = len(filtered)
        start = (page - 1) * page_size
        end = start + page_size
        page_data = filtered[start:end]

        return LawyerListResponse(
            lawyers=[LawyerResponse(**l) for l in page_data],
            total=total,
            page=page,
            page_size=page_size,
        )

    def filter_by_features(
        self,
        case_type: Optional[str] = None,
        jurisdiction: Optional[str] = None,
        language: Optional[str] = None,
    ) -> list[LawyerResponse]:
        """Filter lawyers by extracted case features (for AI matching)."""
        filtered = self._lawyers.copy()

        if case_type and case_type != "unknown":
            filtered = [
                l for l in filtered
                if any(case_type.lower() in s.lower() for s in l.get("specialties", []))
            ]

        if jurisdiction and jurisdiction != "unknown":
            filtered = [
                l for l in filtered
                if any(jurisdiction.lower() in j.lower() for j in l.get("jurisdiction", []))
            ]

        if language:
            filtered = [
                l for l in filtered
                if any(language.lower() in lang.lower() for lang in l.get("language", []))
            ]

        return [LawyerResponse(**l) for l in filtered]
