from pydantic import BaseModel


class ReminderCreate(BaseModel):
    member_id: str
    title: str
    medicine: str
    time: str
    frequency: str
