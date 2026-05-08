from typing import TYPE_CHECKING

from sqlalchemy import Boolean, ForeignKey, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.models.base import Base

if TYPE_CHECKING:
    from app.models.family_member import FamilyMember


class Reminder(Base):
    __tablename__ = "reminders"

    id: Mapped[str] = mapped_column(String(36), primary_key=True)
    member_id: Mapped[str] = mapped_column(String(36), ForeignKey("family_members.id", ondelete="CASCADE"))
    title: Mapped[str] = mapped_column(String(200))
    medicine: Mapped[str] = mapped_column(String(200))
    time: Mapped[str] = mapped_column(String(32))
    frequency: Mapped[str] = mapped_column(String(80))
    active: Mapped[bool] = mapped_column(Boolean, default=True)
    missed: Mapped[bool] = mapped_column(Boolean, default=False)

    member: Mapped["FamilyMember"] = relationship(back_populates="reminders")
