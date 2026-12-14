import api from "./api";
const auth = (token) => ({
    headers: { Authorization: `Bearer ${token}` }
});
const listManagerOrders = async (filters, page, token, signal) => {
    const response = await api.get("/management/orders", {
        ...auth(token), signal, params: { ...filters, page, limit: 10 }
    });
    return response.data.data;
};
const getManagerOrder = async (id, token, signal) => {
    const response = await api.get(`/management/orders/${id}`, {
        ...auth(token), signal
    });
    return response.data.data;
};
const changeOrderStatus = async (id, status, token) => {
    await api.patch(`/management/orders/${id}/status`,
        { order_status: status }, auth(token));
};
const cancelManagerOrder = async (id, reason, token) => {
    await api.patch(`/management/orders/${id}/cancel`, { reason }, auth(token));
};
const collectCod = async (id, token) => {
    await api.post(`/management/orders/${id}/collect-cod`, {}, auth(token));
};
export {
    listManagerOrders, getManagerOrder, changeOrderStatus,
    cancelManagerOrder, collectCod
};