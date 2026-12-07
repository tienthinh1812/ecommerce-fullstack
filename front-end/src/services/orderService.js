import api from "./api"

const auth = (token) => ({
    headers: { Authorization: `Bearer ${token}` }
});

const loadCheckout = async (token, signal) => {
    const config = { ...auth(token), signal };
    const [cart, options] = await Promise.all([
        api.get("/cart", config), api.get("/checkout/options", config)
    ])

    return { cart: cart.data.data, options: options.data.data }
}

const createOrder = async (body, token) => {
    const response = await api.post("/orders", body, auth(token));
    return response.data.data
}

const listOrders = async (page, token, signal) => {
    const response = await api.get("/orders/my-orders", {
        ...auth(token), params: { page, limit: 5 }, signal
    });
    return response.data.data;
}

const getOrder = async (id, token, signal) => {
    const response = await api.get(`/orders/${id}`, { ...auth(token), signal });

    return response.data.data;
}

const cancelOrder = async (id, reason, token) => {
    await api.patch(`/orders/${id}/cancel`, { reason }, auth(token));
}

const createReview = async (productId, body, token) => {
    const response = await api.post(`/products/${productId}/reviews`, body, auth(token));
    return response.data.data;
}

export { loadCheckout, createOrder, listOrders, getOrder, cancelOrder, createReview };
