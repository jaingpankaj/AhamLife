import uuid
from datetime import date

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.models import Appointment, FamilyMember
from app.schemas.family import FamilyMemberCreate


def member_to_dict(db: Session, m: FamilyMember) -> dict:
    appt_count = db.scalar(
        select(func.count()).select_from(Appointment).where(Appointment.member_id == m.id)
    )
    if appt_count is None:
        appt_count = 0
    return {
        "id": m.id,
        "name": m.name,
        "relation": m.relation,
        "age": m.age,
        "blood_group": m.blood_group,
        "avatar": m.avatar,
        "last_checked": m.last_checked.isoformat(),
        "alerts": m.alerts,
        "appointments": appt_count,
    }


def list_members(db: Session) -> list[dict]:
    members = db.scalars(select(FamilyMember).order_by(FamilyMember.name)).all()
    return [member_to_dict(db, m) for m in members]


def get_member(db: Session, member_id: str) -> FamilyMember | None:
    return db.get(FamilyMember, member_id)


def create_member(db: Session, data: FamilyMemberCreate) -> dict:
    m = FamilyMember(
        id=str(uuid.uuid4()),
        name=data.name,
        relation=data.relation,
        age=data.age,
        blood_group=data.blood_group,
        avatar=data.avatar or "👤",
        last_checked=date.today(),
        alerts=0,
    )
    db.add(m)
    db.commit()
    db.refresh(m)
    return member_to_dict(db, m)


def delete_member(db: Session, member_id: str) -> bool:
    m = db.get(FamilyMember, member_id)
    if not m:
        return False
    db.delete(m)
    db.commit()
    return True
