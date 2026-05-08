from fastapi import APIRouter, HTTPException

from app.api.deps import DbSession
from app.schemas.family import FamilyMemberCreate
from app.services import family_service

router = APIRouter()


@router.get("", summary="List family members with appointment counts and avatar")
def list_family(db: DbSession):
    return family_service.list_members(db)


@router.post("", summary="Add a family member (avatar supports emoji icon)")
def add_member(data: FamilyMemberCreate, db: DbSession):
    return family_service.create_member(db, data)


@router.delete("/{member_id}", summary="Remove member and related records (cascade)")
def remove_member(member_id: str, db: DbSession):
    if not family_service.delete_member(db, member_id):
        raise HTTPException(status_code=404, detail="Member not found")
    return {"message": "Deleted"}
