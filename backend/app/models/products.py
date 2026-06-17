import uuid
from ..database import Base
from datetime import datetime, timezone
from sqlalchemy import Column, DateTime, String, Boolean, Float, ForeignKey, func
from sqlalchemy.dialects.postgresql import UUID

class Products(Base):
    __tablename__ = "products"
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    title = Column(String, nullable=False)
    category = Column(String, nullable=False)
    price = Column(Float, nullable=False)
    rating = Column(Float, nullable=False)
    img_key = Column(String(length=512), nullable=True, index=True) 
    updated_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        server_onupdate=func.now(),
        nullable=False,
    )

    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)