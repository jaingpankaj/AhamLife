from typing import TYPE_CHECKING

from sqlalchemy import ForeignKey, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.models.base import Base

if TYPE_CHECKING:
    from app.models.family_member import FamilyMember


class Appointment(Base):
    """Doctor visit per family member; `notes` holds doctor / clinical notes."""

    __tablename__ = "appointments"

    id: Mapped[str] = mapped_column(String(36), primary_key=True)
    member_id: Mapped[str] = mapped_column(String(36), ForeignKey("family_members.id", ondelete="CASCADE"))
    doctor: Mapped[str] = mapped_column(String(200))
    specialty: Mapped[str] = mapped_column(String(120))
    appt_date: Mapped[str] = mapped_column(String(32))
    appt_time: Mapped[str] = mapped_column(String(32))
    visit_type: Mapped[str] = mapped_column("type", String(80))
    notes: Mapped[str] = mapped_column(Text, default="")
    status: Mapped[str] = mapped_column(String(32), default="upcoming")

    member: Mapped["FamilyMember"] = relationship(back_populates="appointments")
