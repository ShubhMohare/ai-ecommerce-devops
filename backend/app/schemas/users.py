from datetime import datetime
from uuid import uuid4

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
    id: uuid4
    username: str
    is_active: bool
    roles: str
    created_at= datetime
    
    model_config = {
        "from_attributes": True
    }