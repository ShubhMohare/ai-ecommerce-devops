from fastapi import FastAPI, status
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI()

origins = [
    "http://localhost.tiangolo.com",
    "https://localhost.tiangolo.com",
    "http://localhost",
    "http://localhost:3000",
]


app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/products", status_code=status.HTTP_200_OK)
def read_products(limit: int = 12, skip: int = 0):
    all_products = [
        {"name": "test name", "category": "test"},
        {"name": "product 2", "category": "test"},
        {"name": "product 3", "category": "test 3"},
        {"name": "product 4", "category": "test 4"},
    ]
    return {"products": all_products[skip: skip + limit]}

@app.get("/products/search", status_code=status.HTTP_200_OK)
def search_products(q: str = ""):
    all_products = [
        {"name": "test name", "category": "test"},
        {"name": "another product", "category": "test"},
        {"name": "test 3", "category": "test 3"},
        {"name": "test 4", "category": "test 4"},
    ]
    filtered = [p for p in all_products if q.lower() in p.get("name", "").lower()]
    return {"products": filtered}