import React from "react";

const Payment = () => {
  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    try {
      const SUCCESS_URL = import.meta.env.VITE_SUCCESS_URL;
      const CANCEL_URL = import.meta.env.VITE_CANCEL_URL;

      const resp = await fetch("/payment/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: [
            {
              amount: 5,
              quantity: 5,
            },
          ],
          success_url: SUCCESS_URL,
          cancel_url: CANCEL_URL,
        }),
      });

      if (!resp.ok) throw new Error(`Server ${resp.status}`);
      const json = await resp.json();

      console.log("success", json);
      window.location.replace(json.url);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="form-row">
        <label htmlFor="card-element">Credit or debit card</label>
        <div id="card-element"></div>

        <div id="card-errors" role="alert"></div>
      </div>

      <button>Submit Payment</button>
    </form>
  );
};

export default Payment;
