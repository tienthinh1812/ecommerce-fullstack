import api from "./api";

const config = (token) => ({
    headers: { Authorization: `Bearer ${token}` }
});

const getCart = async (token, _page, signal) => {
    const response = await api.get("/cart", { ...config(token), signal });
    return response.data.data;
};

const addToCart = async (productId, quantity, token) => {
    await api.post("/cart", { product_id: productId, quantity }, config(token));
};

const updateCartItem = async (id, quantity, token) => {
    await api.put(`/cart/${id}`, { quantity }, config(token));
};

const removeCartItem = async (id, token) => {
    await api.delete(`/cart/${id}`, config(token));
};

export {
    getCart,
    addToCart,
    updateCartItem,
    removeCartItem
};
