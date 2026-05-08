from fastapi import APIRouter

from app.api.deps import DbSession
from app.services import dashboard_service

router = APIRouter()


@router.get("", summary="Aggregated dashboard for overview widgets")
def get_dashboard(db: DbSession):
    return dashboard_service.build_dashboard(db)
