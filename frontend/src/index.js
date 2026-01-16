import React, { useState, useEffect } from "react";
import ReactDOM from "react-dom/client";
import { loadStripe } from "@stripe/stripe-js";
import { Elements } from "@stripe/react-stripe-js";
import App from "./App";
import api from "./api/api";
import "./css/main.css";

let stripePromise = null;

function StripeWrapper() {
  const [stripeKey, setStripeKey] = useState(null);

  useEffect(() => {
    const fetchStripeKey = async () => {
      try {
        const res = await api.get("/payment/config");
        if (res.data.publishableKey) {
          setStripeKey(res.data.publishableKey);
          stripePromise = loadStripe(res.data.publishableKey);
        }
      } catch (err) {
        console.error("Failed to load Stripe key:", err);
        // Continue without Stripe if key is not available
      }
    };
    fetchStripeKey();
  }, []);

  if (!stripeKey) {
    // Render app without Stripe provider if key is not available
    return <App />;
  }

  return (
    <Elements stripe={stripePromise}>
      <App />
    </Elements>
  );
}

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(
  <React.StrictMode>
    <StripeWrapper />
  </React.StrictMode>
);
