from fastapi import APIRouter, HTTPException, status

from app.models.schemas import (
    UserCreate,
    UserLogin,
    UserResponse,
    TokenResponse,
)

router = APIRouter()


@router.post("/register", response_model=TokenResponse)
async def register(user: UserCreate):
    """Register a new user."""
    # TODO: Implement with Supabase Auth
    raise HTTPException(
        status_code=status.HTTP_501_NOT_IMPLEMENTED,
        detail="Registration not yet implemented",
    )


@router.post("/login", response_model=TokenResponse)
async def login(credentials: UserLogin):
    """Login with email and password."""
    # TODO: Implement with Supabase Auth
    raise HTTPException(
        status_code=status.HTTP_501_NOT_IMPLEMENTED,
        detail="Login not yet implemented",
    )


@router.post("/logout")
async def logout():
    """Logout current user."""
    return {"message": "Logged out successfully"}


@router.get("/me", response_model=UserResponse)
async def get_current_user():
    """Get current user info."""
    # TODO: Implement JWT verification
    raise HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Not authenticated",
    )
