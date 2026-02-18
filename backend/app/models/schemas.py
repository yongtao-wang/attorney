from pydantic import BaseModel, EmailStr, Field
from typing import Optional
from datetime import datetime
from uuid import UUID, uuid4


class UserBase(BaseModel):
    email: EmailStr
    name: str
    locale: str = "zh"


class UserCreate(UserBase):
    password: str = Field(min_length=6)


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class UserResponse(BaseModel):
    id: UUID
    email: EmailStr
    name: str
    locale: str
    created_at: datetime


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserResponse


class BarAdmission(BaseModel):
    country: str
    state: Optional[str] = None
    license: str
    year: int


class LegalCase(BaseModel):
    id: str
    case_title: str
    case_type: str
    year: int
    outcome: str  # won / lost / settled
    description: str
    document_url: Optional[str] = None


class LawyerBase(BaseModel):
    name: str
    avatar: Optional[str] = None
    firm: str
    jurisdiction: list[str]
    license_number: str
    years_of_practice: int
    specialties: list[str]
    cases_handled: int
    win_rate: float
    contact_email: EmailStr
    contact_phone: Optional[str] = None
    bio: str
    language: list[str]
    bar_admissions: list[BarAdmission]
    past_cases: list[LegalCase] = []


class LawyerResponse(LawyerBase):
    id: UUID


class LawyerListResponse(BaseModel):
    lawyers: list[LawyerResponse]
    total: int
    page: int
    page_size: int


class LawyerMatchResult(BaseModel):
    lawyer: LawyerResponse
    match_score: float = Field(ge=0, le=100)
    match_reason: str


class ChatMessage(BaseModel):
    role: str = Field(pattern=r"^(user|assistant|system)$")
    content: str


class ConsultRequest(BaseModel):
    message: str
    history: list[ChatMessage] = []
    session_id: Optional[str] = None


class ConsultMatchRequest(BaseModel):
    messages: list[ChatMessage]
    session_id: Optional[str] = None


class ConsultMatchResponse(BaseModel):
    case_type: str
    case_summary: str
    matches: list[LawyerMatchResult]


class ConsultRefineRequest(BaseModel):
    messages: list[ChatMessage]
    current_matches: list[LawyerMatchResult] = []
    refinement: str  # The new user criteria, e.g. "I want a more experienced lawyer"
    session_id: Optional[str] = None


class ConsultationRecord(BaseModel):
    id: UUID = Field(default_factory=uuid4)
    user_id: Optional[UUID] = None
    messages: list[ChatMessage]
    case_type: Optional[str] = None
    matched_lawyers: list[UUID] = []
    created_at: datetime = Field(default_factory=datetime.utcnow)


class ContactRequest(BaseModel):
    lawyer_id: UUID
    consultation_id: Optional[UUID] = None
    case_summary: str
    user_name: str
    user_email: EmailStr
    user_phone: Optional[str] = None


class ContactResponse(BaseModel):
    id: UUID
    lawyer_id: UUID
    email_status: str
    created_at: datetime


class LawyerSearchParams(BaseModel):
    specialty: Optional[str] = None
    jurisdiction: Optional[str] = None
    language: Optional[str] = None
    page: int = 1
    page_size: int = 10
    sort_by: str = "relevance"
