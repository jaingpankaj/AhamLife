from sqlalchemy import ForeignKey, JSON, String
from sqlalchemy.orm import Mapped, mapped_column

from app.models.base import Base


class MemberHealthMetrics(Base):
    """JSON payload matches existing `/api/metrics/{id}` shape (bp series, heart_rate, weight, current)."""

    __tablename__ = "member_health_metrics"

    member_id: Mapped[str] = mapped_column(String(36), ForeignKey("family_members.id", ondelete="CASCADE"), primary_key=True)
    payload: Mapped[dict] = mapped_column(JSON, nullable=False)
