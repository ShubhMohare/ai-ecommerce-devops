import os

from dotenv import load_dotenv
from fastapi import FastAPI, status
from fastapi.middleware.cors import CORSMiddleware
from .routers import users, payment, auth, admin
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from fastapi import Request

load_dotenv()

app = FastAPI()
app.include_router(payment.router)
app.include_router(auth.router)
app.include_router(users.router)
app.include_router(admin.router)

origins = os.getenv("ALLOWED_ORIGINS", [
    "http://localhost:3000",
])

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

PRODUCTS = [
    {"id": "1", "title": "The Great Gatsby", "category": "fiction", "price": 12.99, "rating": 4.5, "thumbnail": "https://covers.openlibrary.org/b/id/8225261-M.jpg"},
    {"id": "2", "title": "Clean Code", "category": "technology", "price": 35.99, "rating": 4.8, "thumbnail": "https://covers.openlibrary.org/b/id/8728691-M.jpg"},
    {"id": "3", "title": "1984", "category": "fiction", "price": 10.99, "rating": 4.7, "thumbnail": "https://covers.openlibrary.org/b/id/8575708-M.jpg"},
    {"id": "4", "title": "The Pragmatic Programmer", "category": "technology", "price": 42.99, "rating": 4.9, "thumbnail": "https://covers.openlibrary.org/b/id/8739161-M.jpg"},
    {"id": "5", "title": "Dune", "category": "sci-fi", "price": 14.99, "rating": 4.8, "thumbnail": "https://covers.openlibrary.org/b/id/2191289-M.jpg"},
    {"id": "6", "title": "Atomic Habits", "category": "self-help", "price": 18.99, "rating": 4.9, "thumbnail": "https://covers.openlibrary.org/b/id/10527166-M.jpg"},
    {"id": "7", "title": "The Hobbit", "category": "fiction", "price": 11.99, "rating": 4.7, "thumbnail": "https://covers.openlibrary.org/b/id/6979861-M.jpg"},
    {"id": "8", "title": "Design Patterns", "category": "technology", "price": 49.99, "rating": 4.6, "thumbnail": "https://covers.openlibrary.org/b/id/690301-M.jpg"},
    {"id": "9", "title": "Sapiens", "category": "history", "price": 16.99, "rating": 4.7, "thumbnail": "https://covers.openlibrary.org/b/id/8171670-M.jpg"},
    {"id": "10", "title": "The Alchemist", "category": "fiction", "price": 9.99, "rating": 4.6, "thumbnail": "https://covers.openlibrary.org/b/id/8224161-M.jpg"},
    {"id": "11", "title": "Brave New World", "category": "sci-fi", "price": 11.49, "rating": 4.4, "thumbnail": "https://covers.openlibrary.org/b/id/8406786-M.jpg"},
    {"id": "12", "title": "Deep Work", "category": "self-help", "price": 17.99, "rating": 4.8, "thumbnail": "https://covers.openlibrary.org/b/id/9252889-M.jpg"},
]

@app.get("/products", status_code=status.HTTP_200_OK)
def read_products(limit: int = 12, skip: int = 0):
    return {"products": PRODUCTS[skip: skip + limit]}


@app.get("/products/search", status_code=status.HTTP_200_OK)
def search_products(q: str = ""):
    filtered = [p for p in PRODUCTS if q.lower() in p["title"].lower()]
    return {"products": filtered}

@app.get("/products/{id}", status_code=status.HTTP_200_OK)
def read_product(id: str):
    from fastapi import HTTPException
    product = next((p for p in PRODUCTS if p["id"] == id), None)
    if product is None:
        raise HTTPException(status_code=404, detail="Product not found")
    
    return {"product": product}