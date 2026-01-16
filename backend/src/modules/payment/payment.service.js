const Stripe = require("stripe");
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

module.exports = {
  createPaymentIntent: async (amount, currency = "cad") => {
    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(amount * 100), // convert to cents
      currency,
      payment_method_types: ["card"], // supports Apple Pay / Google Pay automatically
    });
    return paymentIntent;
  },

  confirmPayment: async (paymentIntentId) => {
    const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);
    return paymentIntent;
  }
};
