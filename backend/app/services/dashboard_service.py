from sqlalchemy import func, select
from sqlalchemy.orm import Session, selectinload

from app.models import Appointment, FamilyMember, Prescription, Reminder
from app.services.appointment_service import appointment_to_dict
from app.services.family_service import member_to_dict as family_member_to_dict
from app.services.reminder_service import reminder_to_dict


def build_dashboard(db: Session) -> dict:
    members = db.scalars(select(FamilyMember).order_by(FamilyMember.name)).all()
    appointments = db.scalars(select(Appointment).options(selectinload(Appointment.member))).all()
    reminders = db.scalars(select(Reminder).options(selectinload(Reminder.member))).all()
    rx_count = db.scalar(select(func.count()).select_from(Prescription)) or 0

    upcoming = [a for a in appointments if a.status == "upcoming"]
    upcoming.sort(key=lambda a: (a.appt_date, a.appt_time))

    missed = [r for r in reminders if r.missed]
    total_alerts = sum(m.alerts for m in members)

    active_slice = [r for r in reminders if r.active][:4]

    return {
        "total_members": len(members),
        "upcoming_appointments": len(upcoming),
        "missed_reminders": len(missed),
        "total_prescriptions": rx_count,
        "total_alerts": total_alerts,
        "next_appointment": appointment_to_dict(upcoming[0]) if upcoming else None,
        "family_members": [family_member_to_dict(db, m) for m in members],
        "recent_appointments": [appointment_to_dict(a) for a in upcoming[:3]],
        "active_reminders": [reminder_to_dict(r) for r in active_slice],
    }
