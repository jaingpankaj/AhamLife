from fastapi import APIRouter

from app.api.deps import DbSession
from app.services import metrics_service

router = APIRouter()


@router.get("/{member_id}", summary="Health metrics series for charts / dashboard")
def get_member_metrics(member_id: str, db: DbSession):
    return metrics_service.get_metrics(db, member_id)
