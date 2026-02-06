"""Main API v1 router."""

from fastapi import APIRouter

from app.api.v1 import classification, dating, doppler, growth, report

api_router = APIRouter()

api_router.include_router(dating.router, prefix="/dating", tags=["Datação"])
api_router.include_router(growth.router, prefix="/growth", tags=["Crescimento"])
api_router.include_router(doppler.router, prefix="/doppler", tags=["Doppler"])
api_router.include_router(classification.router, prefix="/classification", tags=["Classificação"])
api_router.include_router(report.router, prefix="/report", tags=["Relatório"])
