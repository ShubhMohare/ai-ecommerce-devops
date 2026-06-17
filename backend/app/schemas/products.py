from pydantic import BaseModel
from typing import Optional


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
    id: str
    title: str
    category: str
    price: float
    rating: float
    img_key: Optional[str]
    created_at: Optional[str]
    updated_at: Optional[str]

    class Config:
        orm_mode = True