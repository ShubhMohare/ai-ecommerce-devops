import os
from pathlib import Path

from dotenv import load_dotenv
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from .routers import users, payment, auth, admin, products
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from fastapi import Request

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