import api from "./api";

const auth = (token) => ({ headers: { Authorization: `Bearer ${token}` } });

const listAdminUsers = async (filters, page, token, signal) => {
    const response = await api.get("/admin/users", {
        ...auth(token), signal, params: { ...filters, page, limit: 10 }
    });
    return response.data.data;
};

const getAdminUser = async (id, token, signal) => {
    const response = await api.get(`/admin/users/${id}`, { ...auth(token), signal });
    return response.data.data;
};

const changeAdminUser = async (id, field, value, token) => {
    await api.patch(`/admin/users/${id}/${field}`, { [field]: value }, auth(token));
};

const createManager = async (body, token) => {
    const response = await api.post("/admin/managers", body, auth(token));
    return response.data.data;
};

export { listAdminUsers, getAdminUser, changeAdminUser, createManager };
