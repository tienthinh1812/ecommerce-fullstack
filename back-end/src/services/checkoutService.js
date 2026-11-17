const checkout = require("../models/checkoutModel");

const option = async () => {
    const shipping_methods = await checkout.listShipping();
    const payment_method = await checkout.listPayments();

    return { shipping_methods, payment_method };
}

module.exports = {option}