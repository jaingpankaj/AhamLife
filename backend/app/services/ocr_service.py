"""Prescription image extraction. Replace with Google Vision / Textract in production."""

from datetime import date


def demo_scan_extract() -> dict:
    return {
        "doctor": "Dr. Detected Name",
        "date": str(date.today()),
        "medicines": [
            {"name": "Paracetamol", "dosage": "500mg", "frequency": "Twice daily", "duration": "5 days"},
            {"name": "Ibuprofen", "dosage": "400mg", "frequency": "Once daily", "duration": "3 days"},
        ],
        "notes": "Take after meals. Rest adequately.",
    }
