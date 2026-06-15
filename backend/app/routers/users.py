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

    username = create_user_request.username.strip()

    user_model = db.query(Users).filter(Users.username == username).first()
    if user_model is not None:
        return HTTPException(status_code=status.HTTP_409_CONFLICT, content={"message": "User already exists"})

    create_user_model = Users(
        username=username,
        hashed_password=bcrypt_context.hash(create_user_request.password),
        role="customer",
        is_active=True
    )

    db.add(create_user_model)
    db.commit()
    db.refresh(create_user_model)

    return UserResponse.model_validate(create_user_model)

