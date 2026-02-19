"""Vercel serverless entry point for FastAPI."""

from app.main import app  # noqa: F401

# Vercel Python runtime looks for an `app` ASGI object in this module.
# Re-exporting the FastAPI app is all that's needed.
