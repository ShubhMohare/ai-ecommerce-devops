import axios from "axios";
import { useCart } from "../contexts/useCart";
import useAuth from "../contexts/useAuth";

export default function CartPanel() {
  const { items, removeItem, total, open, toggleOpen, clear } = useCart();
  const { api } = useAuth();

  const handleSubmit = async () => {
    const paymentBody = items.map((i) => ({
      name: i.title,
      quantity: i.qty,
      amount: Number(i.price),
    }));

    try {
      const SUCCESS_URL = import.meta.env.VITE_SUCCESS_URL;
      const CANCEL_URL = import.meta.env.VITE_CANCEL_URL;

      const BASE_URL = import.meta.env.VITE_BACKEND_URL;
      const resp = await axios.post(BASE_URL + "/payment/checkout", {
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
                onClick={async () => {
                  try {
                    console.log(it.id);
                    await api.delete(`/carts/products/${it.id}`);

                    removeItem(it.id);
                  } catch (error) {
                    if (axios.isAxiosError(error)) {
                      console.log(error.response?.status);
                      console.log(error.response?.data);
                      console.log(error.response?.headers);
                    } else {
                      console.error(error);
                    }
                  }
                }}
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
          <button
            type="button"
            onClick={handleSubmit}
            className="flex-1 py-2 bg-blue-500 text-white rounded"
          >
            Checkout
          </button>
        </div>
      </div>
    </div>
  );
}
