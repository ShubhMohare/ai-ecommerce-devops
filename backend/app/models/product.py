import uuid
from ..database import Base
from sqlalchemy import Column, DateTime, String, Boolean, Numeric, ForeignKey, func, text
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship

class Product(Base):
    __tablename__ = "products"
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    title = Column(String, nullable=False)
    category = Column(String, nullable=False)
    price = Column(Numeric(10, 2), nullable=False)
    rating = Column(Numeric(3, 2), nullable=False)
    img_key = Column(String(length=512), nullable=True, index=True) 
    is_active = Column(Boolean(), nullable=False, server_default=text('true'))
    updated_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        server_onupdate=func.now(),
        nullable=False,
    )

    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    
    cart_products = relationship("CartProduct", back_populates="product")
    order_products = relationship("OrderProduct", back_populates="product")