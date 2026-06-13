from datetime import datetime
from typing import Optional
from uuid import UUID
from pydantic import BaseModel


class CreateUserRequest(BaseModel):
    username: str
    password: str
    confirm_password: str

    model_config = {
        "json_schema_extra": {
            "example": {
                "username": "username",
                "password": "password",
                "confirm_password": "password"
            }
        }
    }


class UserResponse(BaseModel):
    id: UUID
    username: str
    is_active: bool
    role: Optional[str] = None
    created_at: Optional[datetime] = None

    model_config = {"from_attributes": True}