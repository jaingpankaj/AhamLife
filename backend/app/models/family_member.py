from datetime import date
from typing import TYPE_CHECKING

from sqlalchemy import Date, Integer, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.models.base import Base

if TYPE_CHECKING:
    from app.models.appointment import Appointment
    from app.models.prescription import Prescription
    from app.models.reminder import Reminder


class FamilyMember(Base):
    __tablename__ = "family_members"

    id: Mapped[str] = mapped_column(String(36), primary_key=True)
    name: Mapped[str] = mapped_column(String(200))
    relation: Mapped[str] = mapped_column(String(80))
    age: Mapped[int] = mapped_column(Integer)
    blood_group: Mapped[str] = mapped_column(String(8))
    avatar: Mapped[str] = mapped_column(String(32), default="👤")
    last_checked: Mapped[date] = mapped_column(Date)
    alerts: Mapped[int] = mapped_column(Integer, default=0)

    appointments: Mapped[list["Appointment"]] = relationship(
        back_populates="member", cascade="all, delete-orphan"
    )
    prescriptions: Mapped[list["Prescription"]] = relationship(
        back_populates="member", cascade="all, delete-orphan"
    )
    reminders: Mapped[list["Reminder"]] = relationship(
        back_populates="member", cascade="all, delete-orphan"
    )
