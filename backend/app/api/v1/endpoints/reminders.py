from typing import Optional

from fastapi import APIRouter, HTTPException

from app.api.deps import DbSession
from app.schemas.reminder import ReminderCreate
from app.services import reminder_service

router = APIRouter()


@router.get("", summary="Medicine reminders per family member")
def list_reminders(db: DbSession, member_id: Optional[str] = None):
    return reminder_service.list_reminders(db, member_id)


@router.post("", summary="Create reminder")
def add_reminder(data: ReminderCreate, db: DbSession):
    return reminder_service.create_reminder(db, data)


@router.put("/{rid}/dismiss", summary="Clear missed flag")
def dismiss(rid: str, db: DbSession):
    out = reminder_service.dismiss_reminder(db, rid)
    if not out:
        raise HTTPException(status_code=404, detail="Not found")
    return out


@router.delete("/{rid}", summary="Delete reminder")
def remove(rid: str, db: DbSession):
    if not reminder_service.delete_reminder(db, rid):
        raise HTTPException(status_code=404, detail="Not found")
    return {"message": "Deleted"}
