from fastapi import APIRouter, Depends, HTTPException, Request
from sqlalchemy.orm import Session
from ..database import get_db
from ..models.products import Products
from ..schemas.products import ProductResponse, ProductsPage
from ..extensions import limiter

router = APIRouter(prefix="/products", tags=["products"])


@router.get("", response_model=ProductsPage)
@limiter.limit("100/minute")
async def read_products(request: Request, limit: int = 12, skip: int = 0, db: Session = Depends(get_db)):
    total = db.query(Products).count()
    prods = db.query(Products).offset(skip).limit(limit).all()
    return {"products": prods, "total": total, "limit": limit, "skip": skip}


@router.get("/search", response_model=dict)
@limiter.limit("100/minute")
async def search_products(request: Request, q: str = "", limit: int = 20, skip: int = 0, db: Session = Depends(get_db)):
    query = db.query(Products)
    if q:
        query = query.filter(Products.title.ilike(f"%{q}%"))
    total = query.count()
    prods = query.offset(skip).limit(limit).all()
    return {"products": prods, "total": total}


@router.get("/{product_id}", response_model=dict)
@limiter.limit("100/minute")
async def read_product(request: Request, product_id: str, db: Session = Depends(get_db)):
    prod = db.query(Products).filter(Products.id == product_id).first()
    if not prod:
        raise HTTPException(status_code=404, detail="Product not found")
    return {"product": prod}
