import axios from "axios";
import { useCart } from "../contexts/useCart";
import useAuth from "../contexts/useAuth";

export default function CartPanel() {
  const { items, removeItem, total, open, toggleOpen, clear } = useCart();
  const { api } = useAuth();

  const handleSubmit = async () => {
    const paymentBody = items.map((i) => ({
      product_id: i.id,
      name: i.title,
      quantity: i.qty,
      amount: Number(i.price),
    }));

    try {
      const SUCCESS_URL = import.meta.env.VITE_SUCCESS_URL;
      const CANCEL_URL = import.meta.env.VITE_CANCEL_URL;

      const resp = await api.post("/payment/checkout", {
        items: paymentBody,
        success_url: SUCCESS_URL,
        cancel_url: CANCEL_URL,
      });

      const json = resp.data;
      console.log("success", json);
      window.location.replace(json.url);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <>
      {/* Backdrop */}
      {open && (
        <div className="fixed inset-0 bg-black/30 z-40" onClick={toggleOpen} />
      )}
      <div
        className={`fixed top-0 right-0 h-full w-80 bg-white shadow-2xl transform transition-transform duration-300 z-50 flex flex-col ${
          open ? "translate-x-0" : "translate-x-full"
        }`}
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-gray-100 flex justify-between items-center">
          <h3 className="font-semibold text-gray-900">
            Your Cart{" "}
            <span className="ml-1 text-sm text-gray-400">({items.length})</span>
          </h3>
          <button
            onClick={toggleOpen}
            className="w-7 h-7 flex items-center justify-center rounded-full hover:bg-gray-100 text-gray-500 transition-colors text-lg leading-none"
            aria-label="Close cart"
          >
            ×
          </button>
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto px-5 py-3">
          {items.length === 0 && (
            <div className="flex flex-col items-center justify-center h-40 text-gray-400 text-sm">
              <span className="text-4xl mb-2">🛒</span>
              Your cart is empty.
            </div>
          )}
          {items.map((it) => (
            <div
              key={it.id}
              className="flex justify-between items-start py-3 border-b border-gray-50 last:border-0"
            >
              <div className="min-w-0 flex-1 pr-2">
                <div className="text-sm font-medium text-gray-800 truncate">
                  {it.title}
                </div>
                <div className="text-xs text-gray-500 mt-0.5">
                  {it.qty} ×{" "}
                  <span className="font-medium text-gray-700">
                    ${Number(it.price).toFixed(2)}
                  </span>
                </div>
              </div>
              <button
                onClick={async () => {
                  try {
                    await api.delete(`/carts/products/${it.id}`);
                    removeItem(it.id);
                  } catch (error) {
                    if (axios.isAxiosError(error)) {
                      console.log(error.response?.status);
                    } else {
                      console.error(error);
                    }
                  }
                }}
                className="text-xs text-red-400 hover:text-red-600 transition-colors shrink-0 mt-0.5"
              >
                Remove
              </button>
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="px-5 py-4 border-t border-gray-100 bg-gray-50">
          <div className="flex justify-between items-center mb-4">
            <span className="text-sm text-gray-500">Total</span>
            <span className="text-lg font-bold text-gray-900">
              ${total.toFixed(2)}
            </span>
          </div>
          <div className="flex gap-2">
            <button
              onClick={clear}
              className="flex-1 py-2 bg-white border border-gray-200 text-gray-600 rounded-md text-sm font-medium hover:bg-gray-100 transition-colors"
            >
              Clear
            </button>
            <button
              type="button"
              onClick={handleSubmit}
              disabled={items.length === 0}
              className="flex-1 py-2 bg-cyan-600 text-white rounded-md text-sm font-medium hover:bg-cyan-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              Checkout
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
