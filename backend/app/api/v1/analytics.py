from fastapi import APIRouter

from backend.app.schemas.analytics import AnalyticsDashboardResponse
from backend.app.services.analytics_service import analytics_service

router = APIRouter(prefix="/analytics", tags=["Analytics"])


@router.get("/dashboard", response_model=AnalyticsDashboardResponse)
async def get_dashboard():
    return analytics_service.get_dashboard_metrics()
