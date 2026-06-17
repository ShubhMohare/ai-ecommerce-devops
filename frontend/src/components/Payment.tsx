import axios from "axios";
import React from "react";

const Payment = () => {
  const handleSubmit = async (event: React.SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();

    try {
      const SUCCESS_URL = import.meta.env.VITE_SUCCESS_URL;
      const CANCEL_URL = import.meta.env.VITE_CANCEL_URL;

      const BASE_URL = import.meta.env.VITE_BACKEND_URL;
      const resp = await axios.post(BASE_URL + "/payment/checkout", {
        items: [
          {
            amount: 5,
            quantity: 5,
          },
        ],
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
