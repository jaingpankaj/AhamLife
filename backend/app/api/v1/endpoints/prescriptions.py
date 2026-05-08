from typing import Optional

from fastapi import APIRouter, File, UploadFile

from app.api.deps import DbSession
from app.services import ocr_service, prescription_service

router = APIRouter()


@router.get("", summary="List prescriptions with medicine lines per family member")
def list_prescriptions(db: DbSession, member_id: Optional[str] = None):
    return prescription_service.list_prescriptions(db, member_id)


@router.post("/scan", summary="Upload prescription image; demo OCR extracts structured medicines")
async def scan_prescription(file: UploadFile = File(...)):
    _ = await file.read()
    extracted = ocr_service.demo_scan_extract()
    return {
        "success": True,
        "extracted": extracted,
        "message": "Prescription scanned successfully (demo extraction)",
    }
