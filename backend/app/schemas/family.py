from pydantic import BaseModel, Field


class FamilyMemberCreate(BaseModel):
    name: str
    relation: str
    age: int
    blood_group: str
    avatar: str | None = Field(default="👤")
