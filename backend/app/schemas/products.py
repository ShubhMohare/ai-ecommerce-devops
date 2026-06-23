from datetime import datetime

from pydantic import BaseModel, ConfigDict
from typing import List, Optional
from uuid import UUID


class CreateProductRequest(BaseModel):
    title: str
    category: str
    price: float
    rating: Optional[float] = 0.0
    img_key: Optional[str] = None


class UpdateProductRequest(BaseModel):
    title: Optional[str] = None
    category: Optional[str] = None
    price: Optional[float] = None
    rating: Optional[float] = None
    img_key: Optional[str] = None


class ProductResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    title: str
    category: str
    price: float
    rating: float
    image_url: Optional[str] = None
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None

class ProductsPage(BaseModel):
    products: List[ProductResponse]
    total: int
    limit: int
    skip: int