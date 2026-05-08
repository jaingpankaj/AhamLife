"""Initial demo data when the database is empty."""

import os
import uuid
from datetime import date

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.core.security import hash_password
from app.models import (
    Appointment,
    FamilyMember,
    MemberHealthMetrics,
    Prescription,
    PrescriptionMedicine,
    Reminder,
    User,
)


def seed_demo_user_if_needed(db: Session) -> None:
    """One demo account when no users exist (JWT login). Override via DEMO_USER_EMAIL / DEMO_USER_PASSWORD."""
    n = db.scalar(select(func.count()).select_from(User))
    if n and n > 0:
        return
    email = os.getenv("DEMO_USER_EMAIL", "demo@ahamlife.local").lower().strip()
    password = os.getenv("DEMO_USER_PASSWORD", "changeme123")
    db.add(
        User(
            id=str(uuid.uuid4()),
            email=email,
            hashed_password=hash_password(password),
            full_name="Demo User",
            is_active=True,
        )
    )
    db.commit()


def seed_if_empty(db: Session) -> None:
    count = db.scalar(select(func.count()).select_from(FamilyMember))
    if count and count > 0:
        return

    members = [
        FamilyMember(
            id="1",
            name="Arjun Sharma",
            relation="Self",
            age=38,
            blood_group="O+",
            avatar="👨",
            last_checked=date(2025, 5, 1),
            alerts=1,
        ),
        FamilyMember(
            id="2",
            name="Priya Sharma",
            relation="Spouse",
            age=35,
            blood_group="A+",
            avatar="👩",
            last_checked=date(2025, 4, 28),
            alerts=0,
        ),
        FamilyMember(
            id="3",
            name="Aarav Sharma",
            relation="Son",
            age=10,
            blood_group="O+",
            avatar="👦",
            last_checked=date(2025, 4, 15),
            alerts=2,
        ),
        FamilyMember(
            id="4",
            name="Diya Sharma",
            relation="Daughter",
            age=7,
            blood_group="A+",
            avatar="👧",
            last_checked=date(2025, 5, 3),
            alerts=0,
        ),
    ]
    db.add_all(members)

    appts = [
        Appointment(
            id="a1",
            member_id="1",
            doctor="Dr. Ramesh Nair",
            specialty="Cardiologist",
            appt_date="2025-05-10",
            appt_time="10:30 AM",
            visit_type="Follow-up",
            notes="Check blood pressure trends. Patient on Amlodipine 5mg.",
            status="upcoming",
        ),
        Appointment(
            id="a2",
            member_id="1",
            doctor="Dr. Priya Menon",
            specialty="General Physician",
            appt_date="2025-05-15",
            appt_time="09:00 AM",
            visit_type="Routine Checkup",
            notes="Annual wellness visit. Review cholesterol levels.",
            status="upcoming",
        ),
        Appointment(
            id="a3",
            member_id="2",
            doctor="Dr. Sunita Iyer",
            specialty="Gynecologist",
            appt_date="2025-05-12",
            appt_time="11:00 AM",
            visit_type="Routine",
            notes="Routine annual visit.",
            status="upcoming",
        ),
        Appointment(
            id="a4",
            member_id="3",
            doctor="Dr. Kiran Patel",
            specialty="Pediatrician",
            appt_date="2025-05-08",
            appt_time="03:30 PM",
            visit_type="Vaccination",
            notes="MMR booster due. Check growth chart.",
            status="upcoming",
        ),
        Appointment(
            id="a5",
            member_id="3",
            doctor="Dr. Meera Joshi",
            specialty="Dentist",
            appt_date="2025-04-20",
            appt_time="02:00 PM",
            visit_type="Dental Checkup",
            notes="Cavity in lower molar filled. Next visit in 6 months.",
            status="completed",
        ),
        Appointment(
            id="a6",
            member_id="4",
            doctor="Dr. Kiran Patel",
            specialty="Pediatrician",
            appt_date="2025-05-20",
            appt_time="04:00 PM",
            visit_type="Routine",
            notes="Weight and height check. Vitamin D levels to be tested.",
            status="upcoming",
        ),
    ]
    db.add_all(appts)

    rx1 = Prescription(
        id="p1",
        member_id="1",
        doctor="Dr. Ramesh Nair",
        rx_date="2025-04-10",
        notes="Avoid grapefruit. Monitor BP weekly.",
        image_path=None,
    )
    rx1.medicines = [
        PrescriptionMedicine(name="Amlodipine", dosage="5mg", frequency="Once daily", duration="30 days"),
        PrescriptionMedicine(name="Atorvastatin", dosage="10mg", frequency="Once at night", duration="30 days"),
    ]
    rx2 = Prescription(
        id="p2",
        member_id="3",
        doctor="Dr. Kiran Patel",
        rx_date="2025-04-20",
        notes="Complete the antibiotic course. Take with food.",
        image_path=None,
    )
    rx2.medicines = [
        PrescriptionMedicine(name="Amoxicillin", dosage="250mg", frequency="3 times daily", duration="7 days"),
        PrescriptionMedicine(name="Cetirizine", dosage="5mg", frequency="Once daily", duration="10 days"),
    ]
    db.add_all([rx1, rx2])

    db.add_all(
        [
            Reminder(
                id="r1",
                member_id="3",
                title="Morning Vitamins",
                medicine="Vitamin C + D3",
                time="08:00 AM",
                frequency="Daily",
                active=True,
                missed=True,
            ),
            Reminder(
                id="r2",
                member_id="1",
                title="BP Medication",
                medicine="Amlodipine 5mg",
                time="07:30 AM",
                frequency="Daily",
                active=True,
                missed=False,
            ),
            Reminder(
                id="r3",
                member_id="1",
                title="Cholesterol Med",
                medicine="Atorvastatin 10mg",
                time="09:00 PM",
                frequency="Daily",
                active=True,
                missed=False,
            ),
            Reminder(
                id="r4",
                member_id="2",
                title="Iron Supplement",
                medicine="Ferrous Sulfate",
                time="01:00 PM",
                frequency="Daily",
                active=True,
                missed=False,
            ),
        ]
    )

    db.add_all(
        [
            MemberHealthMetrics(
                member_id="1",
                payload={
                    "bp": [
                        {"date": "Apr 1", "sys": 130, "dia": 85},
                        {"date": "Apr 8", "sys": 128, "dia": 82},
                        {"date": "Apr 15", "sys": 125, "dia": 80},
                        {"date": "Apr 22", "sys": 122, "dia": 79},
                        {"date": "May 1", "sys": 118, "dia": 76},
                        {"date": "May 7", "sys": 115, "dia": 75},
                    ],
                    "heart_rate": [68, 72, 70, 74, 71, 69],
                    "weight": [78, 77.5, 77, 76.8, 76.5, 76.2],
                    "current": {"bp": "115/75", "hr": 69, "weight": "76.2 kg", "bmi": 23.4},
                },
            ),
            MemberHealthMetrics(
                member_id="2",
                payload={
                    "bp": [
                        {"date": "Apr 1", "sys": 115, "dia": 75},
                        {"date": "Apr 8", "sys": 113, "dia": 73},
                        {"date": "Apr 15", "sys": 112, "dia": 74},
                        {"date": "Apr 22", "sys": 114, "dia": 72},
                        {"date": "May 1", "sys": 111, "dia": 73},
                        {"date": "May 7", "sys": 110, "dia": 72},
                    ],
                    "heart_rate": [72, 74, 71, 73, 72, 70],
                    "weight": [58, 57.8, 57.5, 57.3, 57, 56.8],
                    "current": {"bp": "110/72", "hr": 70, "weight": "56.8 kg", "bmi": 21.1},
                },
            ),
        ]
    )

    db.commit()
