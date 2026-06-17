import React from "react";
import { useCart } from "../contexts/CartContext";

export default function CartDrawer() {
  const { items, removeItem, total, open, toggleOpen, clear } = useCart();

  return (
    <div
      className={`fixed top-0 right-0 h-full w-80 bg-white shadow-lg transform transition-transform z-50 ${
        open ? "translate-x-0" : "translate-x-full"
      }`}
    >
      <div className="p-4 border-b flex justify-between items-center">
        <h3 className="font-semibold">Your Cart</h3>
        <button onClick={toggleOpen} className="text-sm text-gray-600">
          Close
        </button>
      </div>
      <div className="p-4 overflow-auto" style={{ maxHeight: "70vh" }}>
        {items.length === 0 && <div>Your cart is empty.</div>}
        {items.map((it) => (
          <div key={it.id} className="flex justify-between items-center mb-3">
            <div>
              <div className="font-medium">{it.title}</div>
              <div className="text-sm text-gray-500">
                {it.qty} × ${it.price}
              </div>
            </div>
            <div>
              <button
                onClick={() => removeItem(it.id)}
                className="text-sm text-red-500"
              >
                Remove
              </button>
            </div>
          </div>
        ))}
      </div>
      <div className="p-4 border-t">
        <div className="flex justify-between mb-3">
          <div className="font-semibold">Total</div>
          <div className="font-medium">${total.toFixed(2)}</div>
        </div>
        <div className="flex gap-2">
          <button onClick={clear} className="flex-1 py-2 bg-gray-200 rounded">
            Clear
          </button>
          <button className="flex-1 py-2 bg-blue-500 text-white rounded">
            Checkout
          </button>
        </div>
      </div>
    </div>
  );
}
