from pydantic import BaseModel


class MedicineExtracted(BaseModel):
    name: str
    dosage: str
    frequency: str
    duration: str


class ExtractedPrescription(BaseModel):
    doctor: str
    date: str
    medicines: list[MedicineExtracted]
    notes: str


class ScanResult(BaseModel):
    success: bool
    extracted: ExtractedPrescription
    message: str
