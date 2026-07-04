import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import useAuth from "../../contexts/useAuth";
import { useCart } from "../../contexts/useCart";

export default function Payment() {
  const [searchParams] = useSearchParams();
  const sessionId = searchParams.get("session_id");
  const canceled = searchParams.get("canceled");
  const effectiveSessionId =
    sessionId && sessionId.includes("{CHECKOUT_SESSION_ID}") ? null : sessionId;
  const { api } = useAuth();
  const [status, setStatus] = useState<string | null>(null);
  const [items, setItems] = useState<
    Array<{
      product_id: string;
      product_name?: string | null;
      quantity: number;
      unit_price: number;
      subtotal: number;
    }>
  >([]);
  const [orderTotal, setOrderTotal] = useState<number | null>(null);
  const [orderCurrency, setOrderCurrency] = useState<string | null>(null);
  const { clear } = useCart();
  const [cartCleared, setCartCleared] = useState(false);

  useEffect(() => {
    if (!effectiveSessionId) return;
    let mounted = true;
    let tries = 0;
    const fetchStatus = async () => {
      try {
        const resp = await api.get(`/payment/session/${effectiveSessionId}`);
        if (!mounted) return;
        setStatus(resp.data.payment_status ?? "unknown");
        setItems(resp.data.items || []);
        setOrderTotal(resp.data.order_total ?? null);
        setOrderCurrency(resp.data.order_currency ?? null);
        if ((resp.data.payment_status ?? "") === "paid" && !cartCleared) {
          try {
            await api.post(`/carts/clear`);
          } catch (err) {
            console.error(err);
          }
          clear();
          setCartCleared(true);
        }
        // if still not paid, poll a few times
        if ((resp.data.payment_status ?? "") !== "paid" && tries < 10) {
          tries += 1;
          setTimeout(fetchStatus, 3000);
        }
      } catch {
        if (!mounted) return;
        setStatus("error");
      }
    };

    fetchStatus();
    return () => {
      mounted = false;
    };
  }, [effectiveSessionId, api, cartCleared, clear]);

  return (
    <div className="p-8">
      <h2 className="text-2xl font-semibold mb-4">Payment result</h2>
      {!sessionId && canceled && (
        <div>Payment was cancelled. You can retry checkout from your cart.</div>
      )}
      {!sessionId && !canceled && <div>No session id provided.</div>}
      {sessionId && (
        <div>
          <div>Session: {sessionId}</div>
          <div className="mt-2">Status: {status ?? "checking..."}</div>
          {orderTotal !== null && (
            <div className="mt-2">
              Order total: {orderCurrency} {orderTotal}
            </div>
          )}
          {items.length > 0 && (
            <div className="mt-4">
              <h3 className="font-semibold">Items</h3>
              <ul className="mt-2">
                {items.map((it) => (
                  <li key={it.product_id} className="flex justify-between">
                    <span>
                      {it.product_name ?? it.product_id} × {it.quantity}
                    </span>
                    <span>${it.subtotal.toFixed(2)}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
