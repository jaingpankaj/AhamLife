import uuid

from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from app.models import Appointment
from app.schemas.appointment import AppointmentCreate


def appointment_to_dict(appt: Appointment) -> dict:
    return {
        "id": appt.id,
        "member_id": appt.member_id,
        "member_name": appt.member.name,
        "doctor": appt.doctor,
        "specialty": appt.specialty,
        "date": appt.appt_date,
        "time": appt.appt_time,
        "type": appt.visit_type,
        "notes": appt.notes,
        "status": appt.status,
    }


def list_appointments(db: Session, member_id: str | None) -> list[dict]:
    q = select(Appointment).options(selectinload(Appointment.member)).order_by(
        Appointment.appt_date, Appointment.appt_time
    )
    if member_id:
        q = q.where(Appointment.member_id == member_id)
    rows = db.scalars(q).all()
    return [appointment_to_dict(a) for a in rows]


def create_appointment(db: Session, data: AppointmentCreate) -> dict:
    appt = Appointment(
        id=str(uuid.uuid4()),
        member_id=data.member_id,
        doctor=data.doctor,
        specialty=data.specialty,
        appt_date=data.date,
        appt_time=data.time,
        visit_type=data.visit_type,
        notes=data.notes or "",
        status=data.status or "upcoming",
    )
    db.add(appt)
    db.commit()
    appt = db.scalars(
        select(Appointment).where(Appointment.id == appt.id).options(selectinload(Appointment.member))
    ).one()
    return appointment_to_dict(appt)


def update_notes(db: Session, appt_id: str, notes: str) -> dict | None:
    appt = db.scalars(
        select(Appointment).where(Appointment.id == appt_id).options(selectinload(Appointment.member))
    ).first()
    if not appt:
        return None
    appt.notes = notes
    db.commit()
    db.refresh(appt)
    return appointment_to_dict(appt)


def complete_appointment(db: Session, appt_id: str) -> dict | None:
    appt = db.scalars(
        select(Appointment).where(Appointment.id == appt_id).options(selectinload(Appointment.member))
    ).first()
    if not appt:
        return None
    appt.status = "completed"
    db.commit()
    db.refresh(appt)
    return appointment_to_dict(appt)
