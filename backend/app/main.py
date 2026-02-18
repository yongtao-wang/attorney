from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.api import auth, consult, lawyers, contact


def create_app() -> FastAPI:
    app = FastAPI(
        title=settings.app_name,
        version="0.1.0",
        docs_url="/api/docs",
        openapi_url="/api/openapi.json",
    )

    # CORS
    app.add_middleware(
        CORSMiddleware,
        allow_origins=[settings.frontend_url],
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    # Routers
    app.include_router(auth.router, prefix="/api/auth", tags=["auth"])
    app.include_router(consult.router, prefix="/api/consult", tags=["consult"])
    app.include_router(lawyers.router, prefix="/api/lawyers", tags=["lawyers"])
    app.include_router(contact.router, prefix="/api/contact", tags=["contact"])

    @app.get("/api/health")
    async def health_check():
        return {"status": "ok", "app": settings.app_name}

    return app


app = create_app()
