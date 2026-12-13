import api from "./api";

const auth = (token) => ({ headers: { Authorization: `Bearer ${token}` } });

const getPayment = async (id, token, signal, management = false) => {
    const path = management ? `/management/orders/${id}` : `/orders/${id}`;
    const response = await api.get(`${path}/payments`, { ...auth(token), signal });
    return response.data.data;
};

const createPayment = async (id, token) => {
    const response = await api.post(`/orders/${id}/payments`, {}, auth(token));
    return response.data.data;
};

const simulatePayment = async (id, code, status, token) => {
    await api.post(`/management/orders/${id}/simulate-payment`,
        { transaction_code: code, status }, auth(token));
};

const listManagerOrders = async (page, token, signal) => {
    const response = await api.get("/management/orders", {
        ...auth(token), signal, params: { page, limit: 10 }
    });
    return response.data.data;
};

const getManagerOrder = async (id, token, signal) => {
    const response = await api.get(`/management/orders/${id}`, { ...auth(token), signal });
    return response.data.data;
};

const changeOrderStatus = async (id, status, token) => {
    await api.patch(`/management/orders/${id}/status`, { order_status: status }, auth(token));
};

const collectCod = async (id, token) => {
    await api.post(`/management/orders/${id}/collect-cod`, {}, auth(token));
};

const cancelManagerOrder = async (id, reason, token) => {
    await api.patch(`/management/orders/${id}/cancel`, { reason }, auth(token));
};

const listProductReviews = async (productId, page, signal) => {
    const response = await api.get(`/products/${productId}/reviews`, {
        signal, params: { page, limit: 5 }
    });
    return response.data.data;
};

const listReviews = async (page, token, signal, management = false) => {
    const path = management ? "/management/reviews" : "/reviews/my-reviews";
    const response = await api.get(path, {
        ...auth(token), signal, params: { page, limit: 5 }
    });
    return response.data.data;
};

const editReview = async (id, body, token) => {
    await api.put(`/reviews/${id}`, body, auth(token));
};

const removeReview = async (id, token) => {
    await api.delete(`/reviews/${id}`, auth(token));
};

const moderateReview = async (id, body, token) => {
    await api.patch(`/management/reviews/${id}/status`, body, auth(token));
};

export {
    getPayment,
    createPayment,
    simulatePayment,
    listManagerOrders,
    getManagerOrder,
    changeOrderStatus,
    collectCod,
    cancelManagerOrder,
    listProductReviews,
    listReviews,
    editReview,
    removeReview,
    moderateReview
};
