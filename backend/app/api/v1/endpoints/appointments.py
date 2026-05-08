from typing import Optional

from fastapi import APIRouter, HTTPException

from app.api.deps import DbSession
from app.schemas.appointment import AppointmentCreate, AppointmentNotesUpdate
from app.services import appointment_service

router = APIRouter()


@router.get("", summary="List appointments; filter by family member")
def list_appointments(db: DbSession, member_id: Optional[str] = None):
    return appointment_service.list_appointments(db, member_id)


@router.post("", summary="Book appointment for a family member")
def book_appointment(data: AppointmentCreate, db: DbSession):
    return appointment_service.create_appointment(db, data)


@router.put("/{appt_id}/notes", summary="Update doctor notes on an appointment")
def update_notes(appt_id: str, note: AppointmentNotesUpdate, db: DbSession):
    out = appointment_service.update_notes(db, appt_id, note.notes)
    if not out:
        raise HTTPException(status_code=404, detail="Appointment not found")
    return out


@router.put("/{appt_id}/complete", summary="Mark appointment completed")
def complete(appt_id: str, db: DbSession):
    out = appointment_service.complete_appointment(db, appt_id)
    if not out:
        raise HTTPException(status_code=404, detail="Not found")
    return out
