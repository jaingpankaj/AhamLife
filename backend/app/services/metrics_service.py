from sqlalchemy.orm import Session

from app.models import MemberHealthMetrics


def get_metrics(db: Session, member_id: str) -> dict:
    row = db.get(MemberHealthMetrics, member_id)
    if row:
        return row.payload
    return {"bp": [], "heart_rate": [], "weight": [], "current": {}}
