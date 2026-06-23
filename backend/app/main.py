import os
from pathlib import Path
from dotenv import load_dotenv
from fastapi import FastAPI
from fastapi.concurrency import asynccontextmanager
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from backend.app.services.image_service import ImageService
from .routers import users, payment, auth, admin, products
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from fastapi import Request, status
from .extensions import limiter
from slowapi.errors import RateLimitExceeded
from slowapi.middleware import SlowAPIMiddleware

load_dotenv()

UPLOADS_DIR = Path(__file__).parent.parent / "uploads"
UPLOADS_DIR.mkdir(exist_ok=True)

app = FastAPI()
app.mount("/uploads", StaticFiles(directory=str(UPLOADS_DIR)), name="uploads")
app.include_router(payment.router)
app.include_router(auth.router)
app.include_router(users.router)
app.include_router(admin.router)
app.include_router(products.router)

origins = os.getenv("ALLOWED_ORIGINS", "")

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.state.limiter = limiter
app.add_middleware(SlowAPIMiddleware)

@asynccontextmanager
async def lifespan(app: FastAPI) :
    app.state.image_service = ImageService()
    yield
    
def get_image_service(request: Request)-> ImageService:
    return request.app.state.image_service

app = FastAPI(lifespan=lifespan)

@app.exception_handler(RateLimitExceeded)
async def rate_limit_handler(request: Request, exc: RateLimitExceeded):
    return JSONResponse(status_code=429, content={"detail": "Rate limit exceeded"})

@app.get("/health", status_code=status.HTTP_200_OK)
@limiter.limit("5/minute")
async def health_check(request: Request):
    return {"status": "ok"}

@app.exception_handler(RequestValidationError)
async def validation_exception_handler(request: Request, exc: RequestValidationError):
    errors: dict = {}
    for err in exc.errors():
        loc = err.get("loc", [])

        field = None
        if len(loc) >= 2 and loc[0] == "body":
            field = loc[1]
        elif len(loc) > 0:
            field = loc[-1]
        msg = err.get("msg")
        if field:
            if field not in errors:
                errors[field] = msg

    return JSONResponse(status_code=400, content={"errors": errors})