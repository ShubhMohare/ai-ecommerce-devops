from dotenv import load_dotenv
from fastapi import APIRouter, HTTPException, status
import os
from httpx import request
from pydantic import BaseModel
import stripe

router = APIRouter(
    prefix="/payment",
    tags=["payment"]
)

load_dotenv()

stripe.api_key = os.environ.get("STRIPE_API_KEY")

class CartItem(BaseModel):
    amount: float
    quantity: int
    
class CreateCheckoutRequest(BaseModel):
    items: list[CartItem]
    success_url: str
    cancel_url: str

@router.post("/create-checkout", status_code=status.HTTP_200_OK)
def create_checkout(payload: CreateCheckoutRequest):
    
    itemsToBuy = []
    for it in payload.items:
        
        cents = int(round(it.amount * 100))
        if cents < 50: 
            raise HTTPException(400, "amount too small")
        
        itemsToBuy.append({
            "price_data": {
                "currency": "usd",
                "unit_amount": cents,
                "product_data": {"name": "Custom purchase"}
            },
            "quantity": it.quantity
        })
        
    session = stripe.checkout.Session.create(
        payment_method_types=["card"],
        mode="payment",
        line_items=itemsToBuy,
        success_url=payload.success_url,
        cancel_url=payload.cancel_url,
    )
    
    return {"url": session.url}
    
    