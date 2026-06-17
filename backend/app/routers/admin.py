from fastapi import APIRouter, Depends, HTTPException, status
from ..routers.auth import require_admin
from sqlalchemy.orm import Session
from ..database import get_db
from ..models.products import Products
from ..schemas.products import CreateProductRequest, UpdateProductRequest, ProductResponse
from typing import List

router = APIRouter(
    prefix="/admin",
    tags=["admin"]
)


@router.post("/products", response_model=ProductResponse, dependencies=[Depends(require_admin)])
async def create_product(data: CreateProductRequest, db: Session = Depends(get_db)):
    product = Products(
        title=data.title,
        category=data.category,
        price=data.price,
        rating=data.rating or 0.0,
        img_key=data.img_key,
    )
    db.add(product)
    db.commit()
    db.refresh(product)
    return product


@router.get("/products", response_model=List[ProductResponse], dependencies=[Depends(require_admin)])
async def list_products(limit: int = 100, skip: int = 0, db: Session = Depends(get_db)):
    prods = db.query(Products).offset(skip).limit(limit).all()
    return prods


@router.put("/products/{product_id}", response_model=ProductResponse, dependencies=[Depends(require_admin)])
async def update_product(product_id: str, data: UpdateProductRequest, db: Session = Depends(get_db)):
    product = db.query(Products).filter(Products.id == product_id).first()
    if not product:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Product not found")
    for field, val in data.model_dump().items():
        if val is not None:
            setattr(product, field, val)
    db.commit()
    db.refresh(product)
    return product


@router.delete("/products/{product_id}", dependencies=[Depends(require_admin)])
async def delete_product(product_id: str, db: Session = Depends(get_db)):
    product = db.query(Products).filter(Products.id == product_id).first()
    if not product:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Product not found")
    db.delete(product)
    db.commit()
    return {"msg": "deleted"}