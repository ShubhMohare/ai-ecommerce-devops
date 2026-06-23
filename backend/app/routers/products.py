from fastapi import APIRouter, Depends, HTTPException, Request
from sqlalchemy.orm import Session
from .deps import get_image_service
from ..services.image_service import ImageService
from ..database import get_db
from ..models.products import Products
from ..schemas.products import ProductResponse, ProductsPage
from ..extensions import limiter

router = APIRouter(prefix="/products", tags=["products"])


@router.get("", response_model=ProductsPage)
@limiter.limit("100/minute")
async def read_products(request: Request, limit: int = 12, skip: int = 0, db: Session = Depends(get_db), image_service: ImageService = Depends(get_image_service)):
    total = db.query(Products).count()
    prods = db.query(Products).offset(skip).limit(limit).all()
    return {
        "products": [
            ProductResponse(
                id=str(p.id),
                title=p.title,
                category=p.category,
                price=p.price,
                rating=p.rating,
                image_url=image_service.get_image_url(p.img_key) if p.img_key else None,
                created_at=p.created_at,
                updated_at=p.updated_at
            )
            for p in prods
        ],
        "total": total,
        "limit": limit,
        "skip": skip,
    }


@router.get("/search", response_model=dict)
@limiter.limit("100/minute")
async def search_products(request: Request, q: str = "", limit: int = 20, skip: int = 0, db: Session = Depends(get_db), image_service: ImageService = Depends(get_image_service)):
    query = db.query(Products)
    if q:
        query = query.filter(Products.title.ilike(f"%{q}%"))
        
    total = query.count()
    prods = query.offset(skip).limit(limit).all()
    
    return {
            "products": [
                {
                    "id": str(p.id),
                    "title": p.title,
                    "category": p.category,
                    "price": p.price,
                    "rating": p.rating,
                    "image_url": image_service.get_image_url(p.img_key) if p.img_key else None,
                }
                for p in prods
            ],
            "total": total,
            "limit": limit,
            "skip": skip,
        }


@router.get("/{product_id}", response_model=dict)
@limiter.limit("100/minute")
async def read_product(request: Request, product_id: str, db: Session = Depends(get_db),  image_service: ImageService=Depends(get_image_service)):
    product = db.query(Products).filter(Products.id == product_id).first()
    if not product or not product.img_key: 
        raise HTTPException(status_code=404, detail="Product not found")
    
    url = image_service.get_image_url(product.img_key)
    
    return {"product":{
            "id": str(product.id),
            "title": product.title,
            "category": product.category,
            "price": product.price,
            "rating": product.rating,
            "image_url": url,
        }
    }
