from fastapi import APIRouter, Depends

from app.api.deps import get_current_user
from app.api.v1.endpoints import appointments, auth, dashboard, family, metrics, prescriptions, reminders

public_router = APIRouter()
public_router.include_router(auth.router, prefix="/auth", tags=["auth"])

protected_router = APIRouter(dependencies=[Depends(get_current_user)])
protected_router.include_router(auth.me_router, prefix="/auth", tags=["auth"])
protected_router.include_router(dashboard.router, prefix="/dashboard", tags=["dashboard"])
protected_router.include_router(family.router, prefix="/family", tags=["family"])
protected_router.include_router(appointments.router, prefix="/appointments", tags=["appointments"])
protected_router.include_router(prescriptions.router, prefix="/prescriptions", tags=["prescriptions"])
protected_router.include_router(reminders.router, prefix="/reminders", tags=["reminders"])
protected_router.include_router(metrics.router, prefix="/metrics", tags=["metrics"])

api_router = APIRouter()
api_router.include_router(public_router)
api_router.include_router(protected_router)
