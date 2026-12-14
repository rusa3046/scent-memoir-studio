/* Scent Memoir Studio: the two addresses the site needs to leave test mode. Paste them in and push.
   STRIPE_PAYMENT_LINK: the https://buy.stripe.com/... link for the $145 tasting (Stripe hosts the checkout).
   FORMSPREE_ENDPOINT:  the https://formspree.io/f/xxxxxxx endpoint for the inquiry form.
   While either is empty, that form stays in its labelled test mode. */
window.SMS_CONFIG = {
  STRIPE_PAYMENT_LINK: "",
  FORMSPREE_ENDPOINT: ""
};
