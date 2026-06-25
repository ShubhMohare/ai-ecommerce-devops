import enum
import uuid
from ..database import Base
from datetime import datetime, timezone
from sqlalchemy import Column, DateTime, Enum, String, Boolean, Float, ForeignKey, func
from sqlalchemy.dialects.postgresql import UUID

class CartStatus(enum.Enum):
    active = "active"
    checked_out = "checked_out"
    abandoned = "abandoned"

class Carts(Base):
    __tablename__ = "products"
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False)
    status = Column(
        Enum(CartStatus, name="cart_status"),
        nullable=False,
        server_default="active",
    )
    updated_at = Column(DateTime(timezone=True),server_default=func.now(),server_onupdate=func.now(),nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
