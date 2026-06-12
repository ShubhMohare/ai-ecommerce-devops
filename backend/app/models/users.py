import uuid
from datetime import datetime, timezone
from ..database import Base
from sqlalchemy import Column, DateTime, Integer, String

class Users(Base):
    __tablename__ = "notes"
    
    id = Column(String, primary_key=True, index=True, default=lambda: uuid.uuid4().hex)
    username = Column(String)
    hashed_password = Column(String)
    is_active = Column(String)
    role = Column(String)
    created_at = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))