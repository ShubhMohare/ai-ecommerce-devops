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

PRODUCTS = [
    {
        "id": "1",
        "title": "The Great Gatsby",
        "category": "fiction",
        "price": 12.99,
        "rating": 4.5,
        "thumbnail": "https://covers.openlibrary.org/b/id/8225261-M.jpg",
        "description": "A classic novel about wealth, ambition, and the American dream in the Jazz Age.",
    },
    {
        "id": "2",
        "title": "Clean Code",
        "category": "technology",
        "price": 35.99,
        "rating": 4.8,
        "thumbnail": "https://covers.openlibrary.org/b/id/8728691-M.jpg",
        "description": "Practical guidance for writing readable, maintainable, and professional code.",
    },
    {
        "id": "3",
        "title": "1984",
        "category": "fiction",
        "price": 10.99,
        "rating": 4.7,
        "thumbnail": "https://covers.openlibrary.org/b/id/8575708-M.jpg",
        "description": "A dystopian story about surveillance, control, and the power of truth.",
    },
    {
        "id": "4",
        "title": "The Pragmatic Programmer",
        "category": "technology",
        "price": 42.99,
        "rating": 4.9,
        "thumbnail": "https://covers.openlibrary.org/b/id/8739161-M.jpg",
        "description": "Timeless advice for building better software and improving everyday development habits.",
    },
    {
        "id": "5",
        "title": "Dune",
        "category": "sci-fi",
        "price": 14.99,
        "rating": 4.8,
        "thumbnail": "https://covers.openlibrary.org/b/id/2191289-M.jpg",
        "description": "An epic sci-fi saga of politics, prophecy, and survival on the desert planet Arrakis.",
    },
    {
        "id": "6",
        "title": "Atomic Habits",
        "category": "self-help",
        "price": 18.99,
        "rating": 4.9,
        "thumbnail": "https://covers.openlibrary.org/b/id/10527166-M.jpg",
        "description": "A simple framework for building good habits and breaking unhelpful routines.",
    },
    {
        "id": "7",
        "title": "The Hobbit",
        "category": "fiction",
        "price": 11.99,
        "rating": 4.7,
        "thumbnail": "https://covers.openlibrary.org/b/id/6979861-M.jpg",
        "description": "A charming adventure that follows Bilbo Baggins on a quest for treasure and courage.",
    },
    {
        "id": "8",
        "title": "Design Patterns",
        "category": "technology",
        "price": 49.99,
        "rating": 4.6,
        "thumbnail": "https://covers.openlibrary.org/b/id/690301-M.jpg",
        "description": "A foundational reference for reusable object-oriented software design solutions.",
    },
    {
        "id": "9",
        "title": "Sapiens",
        "category": "history",
        "price": 16.99,
        "rating": 4.7,
        "thumbnail": "https://covers.openlibrary.org/b/id/8171670-M.jpg",
        "description": "A sweeping history of humankind from early ancestors to the modern age.",
    },
    {
        "id": "10",
        "title": "The Alchemist",
        "category": "fiction",
        "price": 9.99,
        "rating": 4.6,
        "thumbnail": "https://covers.openlibrary.org/b/id/8224161-M.jpg",
        "description": "An inspiring tale about following your dreams and listening to your own journey.",
    },
    {
        "id": "11",
        "title": "Brave New World",
        "category": "sci-fi",
        "price": 11.49,
        "rating": 4.4,
        "thumbnail": "https://covers.openlibrary.org/b/id/8406786-M.jpg",
        "description": "A provocative dystopian novel about engineered happiness and social control.",
    },
    {
        "id": "12",
        "title": "Deep Work",
        "category": "self-help",
        "price": 17.99,
        "rating": 4.8,
        "thumbnail": "https://covers.openlibrary.org/b/id/9252889-M.jpg",
        "description": "A productivity guide for mastering focused, distraction-free work in a noisy world.",
    },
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