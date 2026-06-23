import shutil
from pathlib import Path
from uuid import uuid4
from fastapi import APIRouter, Depends, HTTPException, Request, UploadFile, File, status
from backend.app.main import get_image_service
from backend.app.services.image_service import ImageService
from ..routers.auth import require_admin
from sqlalchemy.orm import Session
from ..database import get_db
from ..models.products import Products
from ..schemas.products import CreateProductRequest, UpdateProductRequest, ProductResponse
from typing import List
from ..extensions import limiter

UPLOADS_DIR = Path(__file__).parent.parent.parent / "uploads"
UPLOADS_DIR.mkdir(exist_ok=True)

ALLOWED_IMAGE_TYPES = {"image/jpeg", "image/png", "image/webp", "image/gif"}
MAX_IMAGE_BYTES = 5 * 1024 * 1024  # 5 MB

router = APIRouter(
    prefix="/admin",
    tags=["admin"],
    dependencies=[Depends(require_admin)]
)


@router.post("/products", response_model=ProductResponse)
@limiter.limit("30/minute")
async def create_product(request: Request,
                         data: CreateProductRequest,
                         image: UploadFile, 
                         db: Session = Depends(get_db), 
                         image_service: ImageService=Depends(get_image_service)):
    
    product = Products(
        title=data.title,
        category=data.category,
        price=data.price,
        rating=data.rating or 0.0,
        img_key="",
    )
    db.add(product)
    db.commit()
    db.refresh(product)
    
    object_key = await image_service.create_image(
        product_id=product.id,
        upload_file=image,
        content_type=image.content_type,
    )
    
    product.img_key = object_key
    db.commit()
    
    return product


@router.get("/products", response_model=List[ProductResponse])
@limiter.limit("30/minute")
async def list_products(request: Request, 
                        limit: int = 100, 
                        skip: int = 0,
                        db: Session = Depends(get_db),  
                        image_service: ImageService = Depends(get_image_service)):
    prods = db.query(Products).offset(skip).limit(limit).all()
    return [
        ProductResponse(
            id=str(p.id),
            title=p.title,
            category=p.category,
            price=p.price,
            rating=p.rating,
            image_url=image_service.get_image_url(p.img_key) if p.img_key else None,
        )
        for p in prods
    ]


@router.put("/products/{product_id}", response_model=ProductResponse)
@limiter.limit("30/minute")
async def update_product(request: Request, 
                         product_id: str, 
                         data: UpdateProductRequest, 
                         image: UploadFile | None = File(None), 
                         db: Session = Depends(get_db),
                         image_service: ImageService = Depends(get_image_service)):
    product = db.query(Products).filter(Products.id == product_id).first()
    if not product:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Product not found")
    
    for field, val in data.model_dump().items():
        if val is not None:
            setattr(product, field, val)
            
    if image is not None:
        if image.content_type not in ALLOWED_IMAGE_TYPES:
            raise HTTPException(status_code=400, detail="Unsupported image type")

        # upload new image (choose ONE approach: MinIO service or local file)
        object_key = await image_service.create_image(
            product_id=product.id,
            upload_file=image,
            content_type=image.content_type,
        )
        product.img_key = object_key
    
    db.commit()
    db.refresh(product)
    return product


@router.delete("/products/{product_id}")
@limiter.limit("30/minute")
async def delete_product(request: Request, 
                         product_id: str, 
                         db: Session = Depends(get_db),
                         image_service: ImageService = Depends(get_image_service)):
    product = db.query(Products).filter(Products.id == product_id).first()
    if not product:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Product not found")

    if getattr(product, "img_key", None):
        await image_service.delete_image(product.img_key)

    db.delete(product)
    db.commit()
    return {"msg": "deleted"}

@router.post("/products/{product_id}/image", response_model=ProductResponse)
@limiter.limit("30/minute")
async def upload_product_image(request: Request, product_id: str, file: UploadFile = File(...), db: Session = Depends(get_db)):
    product = db.query(Products).filter(Products.id == product_id).first()
    if not product:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Product not found")

    if file.content_type not in ALLOWED_IMAGE_TYPES:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Unsupported image type")

    contents = await file.read()
    if len(contents) > MAX_IMAGE_BYTES:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Image exceeds 5 MB limit")

    ext = Path(file.filename or "img").suffix or ".jpg"
    filename = f"{uuid4().hex}{ext}"
    dest = UPLOADS_DIR / filename
    dest.write_bytes(contents)

    product.img_key = f"/uploads/{filename}"
    db.commit()
    db.refresh(product)
    return product