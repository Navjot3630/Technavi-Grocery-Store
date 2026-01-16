import { useState, useEffect } from "react";
import { CardElement, useStripe, useElements } from "@stripe/react-stripe-js";
import { useNavigate } from "react-router-dom";
import api from "../api/api";
import "../css/checkout.css";

export default function PaymentForm({ order_id, total, onSuccess }) {
  const stripe = useStripe();
  const elements = useElements();
  const navigate = useNavigate();

  const [clientSecret, setClientSecret] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [initializing, setInitializing] = useState(true);

  useEffect(() => {
    const createPayment = async () => {
      try {
        const res = await api.post("/payment/create", { order_id });
        setClientSecret(res.data.clientSecret);
      } catch (err) {
        console.error(err);
        setError(err.response?.data?.error || "Failed to create payment intent");
      } finally {
        setInitializing(false);
      }
    };
    createPayment();
  }, [order_id]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!stripe || !elements) return;
    setLoading(true);
    setError("");

    try {
      const card = elements.getElement(CardElement);

      const { paymentIntent, error: stripeError } = await stripe.confirmCardPayment(
        clientSecret,
        {
          payment_method: {
            card: card,
          },
        }
      );

      if (stripeError) {
        setError(stripeError.message);
        setLoading(false);
        return;
      }

      if (paymentIntent.status === "succeeded") {
        // Mark order as paid in backend
        await api.post("/payment/mark-paid", { order_id });

        setSuccess(true);
        setError("");
        
        if (onSuccess) {
          setTimeout(() => {
            onSuccess();
          }, 2000);
        } else {
          setTimeout(() => {
            navigate("/orders");
          }, 2000);
        }
      }
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.error || "Payment failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (initializing) {
    return <p className="payment-loading">Loading payment form...</p>;
  }

  if (success) {
    return (
      <div className="payment-success">
        <p>✓ Payment successful! Thank you for your order.</p>
        <p>Redirecting to your orders...</p>
      </div>
    );
  }

  if (error && !clientSecret) {
    return (
      <div className="payment-error">
        <p>{error}</p>
        <p>Please try again or contact support.</p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="payment-form">
      <div className="card-element-container">
        <CardElement
          options={{
            style: {
              base: {
                fontSize: "16px",
                color: "#32325d",
                fontFamily: "Arial, sans-serif",
                "::placeholder": {
                  color: "#aab7c4",
                },
              },
              invalid: {
                color: "#fa755a",
                iconColor: "#fa755a",
              },
            },
          }}
        />
      </div>
      {error && <p className="error-message">{error}</p>}
      <button
        type="submit"
        disabled={!stripe || loading || !clientSecret}
        className="btn-primary btn-pay"
      >
        {loading ? "Processing Payment..." : `Pay $${parseFloat(total || 0).toFixed(2)}`}
      </button>
      <p className="payment-note">
        Test card: 4242 4242 4242 4242 | Any future date | Any CVC
      </p>
    </form>
  );
}
