from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from app.models import Prescription


def prescription_to_dict(rx: Prescription) -> dict:
    return {
        "id": rx.id,
        "member_id": rx.member_id,
        "member_name": rx.member.name,
        "doctor": rx.doctor,
        "date": rx.rx_date,
        "medicines": [
            {
                "name": m.name,
                "dosage": m.dosage,
                "frequency": m.frequency,
                "duration": m.duration,
            }
            for m in rx.medicines
        ],
        "notes": rx.notes,
        "image": rx.image_path,
    }


def list_prescriptions(db: Session, member_id: str | None) -> list[dict]:
    q = select(Prescription).options(selectinload(Prescription.medicines), selectinload(Prescription.member))
    if member_id:
        q = q.where(Prescription.member_id == member_id)
    rows = db.scalars(q).all()
    return [prescription_to_dict(r) for r in rows]
