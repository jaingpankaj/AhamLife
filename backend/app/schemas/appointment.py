from pydantic import BaseModel, ConfigDict, Field


class AppointmentCreate(BaseModel):
    model_config = ConfigDict(populate_by_name=True)

    member_id: str
    doctor: str
    specialty: str
    date: str
    time: str
    visit_type: str = Field(alias="type")
    notes: str | None = ""
    status: str | None = "upcoming"


class AppointmentNotesUpdate(BaseModel):
    appointment_id: str
    notes: str
