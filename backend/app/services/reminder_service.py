import uuid

from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from app.models import Reminder
from app.schemas.reminder import ReminderCreate


def reminder_to_dict(r: Reminder) -> dict:
    return {
        "id": r.id,
        "member_id": r.member_id,
        "member_name": r.member.name,
        "title": r.title,
        "medicine": r.medicine,
        "time": r.time,
        "frequency": r.frequency,
        "active": r.active,
        "missed": r.missed,
    }


def list_reminders(db: Session, member_id: str | None) -> list[dict]:
    q = select(Reminder).options(selectinload(Reminder.member)).order_by(Reminder.time)
    if member_id:
        q = q.where(Reminder.member_id == member_id)
    rows = db.scalars(q).all()
    return [reminder_to_dict(r) for r in rows]


def create_reminder(db: Session, data: ReminderCreate) -> dict:
    r = Reminder(
        id=str(uuid.uuid4()),
        member_id=data.member_id,
        title=data.title,
        medicine=data.medicine,
        time=data.time,
        frequency=data.frequency,
        active=True,
        missed=False,
    )
    db.add(r)
    db.commit()
    r = db.scalars(select(Reminder).where(Reminder.id == r.id).options(selectinload(Reminder.member))).one()
    return reminder_to_dict(r)


def dismiss_reminder(db: Session, rid: str) -> dict | None:
    r = db.scalars(select(Reminder).where(Reminder.id == rid).options(selectinload(Reminder.member))).first()
    if not r:
        return None
    r.missed = False
    db.commit()
    db.refresh(r)
    return reminder_to_dict(r)


def delete_reminder(db: Session, rid: str) -> bool:
    r = db.get(Reminder, rid)
    if not r:
        return False
    db.delete(r)
    db.commit()
    return True
