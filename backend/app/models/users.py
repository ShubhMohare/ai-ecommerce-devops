import uuid
from datetime import datetime, timezone
from ..database import Base
from sqlalchemy import UUID, Column, DateTime, Integer, String

class Users(Base):
    __tablename__ = "notes"
    
    id = Column(UUID(as_uuid=True), primary_key=True, index=True, default=uuid.uuid4)
    username = Column(String)
    hashed_password = Column(String)
    is_active = Column(String)
    role = Column(String)
    created_at = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))