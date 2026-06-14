from datetime import timedelta
from typing import Annotated
import re

from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.responses import JSONResponse
from sqlalchemy.orm import Session
from ..models.users import Users
from ..schemas.users import CreateUserRequest, UserResponse
from ..database.db import get_db
from passlib.context import CryptContext

router = APIRouter(
    prefix="/users",
    tags=["users"]
)

bcrypt_context = CryptContext(schemes=["bcrypt"], 
                              deprecated="auto")

db_dependency = Annotated[Session, Depends(get_db)]

@router.get("", response_model=list[UserResponse], status_code=status.HTTP_200_OK)
async def read_users(db: db_dependency):
    users = db.query(Users).all()
    
    return [UserResponse.model_validate(u) for u in users]

@router.post("", response_model=UserResponse, status_code=status.HTTP_201_CREATED)
async def create_user(db: db_dependency,
                      create_user_request: CreateUserRequest):

    errors: dict = {}
    username = (create_user_request.username or "").strip()
    password = create_user_request.password or ""
    confirm = create_user_request.confirm_password or ""

    username_regex = re.compile(r"^[a-zA-Z0-9_]{3,20}$")
    min_password_length = 8

    if not username:
        errors["username"] = "This field is required."
    elif not username_regex.match(username):
        errors["username"] = "Username must be 3–20 chars: letters, numbers, or _."

    if not password:
        errors["password"] = "This field is required."
    elif len(password) < min_password_length:
        errors["password"] = f"Password must be ≥ {min_password_length} characters."

    if not confirm:
        errors["confirm_password"] = "This field is required."
    elif password != confirm:
        errors["confirm_password"] = "Passwords do not match."

    if errors:
        return JSONResponse(status_code=status.HTTP_400_BAD_REQUEST, content={"errors": errors})

    # uniqueness check
    user_model = db.query(Users).filter(Users.username == username).first()
    if user_model is not None:
        return JSONResponse(status_code=status.HTTP_409_CONFLICT, content={"message": "User already exists"})

    create_user_model = Users(
        username=username,
        hashed_password=bcrypt_context.hash(password),
        role="customer",
        is_active=True
    )

    db.add(create_user_model)
    db.commit()
    db.refresh(create_user_model)

    return UserResponse.model_validate(create_user_model)

