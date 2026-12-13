import api from "./api";
const searchProducts = async (query, _page, signal) => {
    const params = new URLSearchParams(query);
    params.set("limit", "8");
    const response = await api.get("/products", { params, signal });
    return response.data;
};
const getCategories = async (_id, _page, signal) => {
    const response = await api.get("/categories", { signal });
    return response.data.data;
};
const suggestProducts = async (term, signal) => {
    const response = await api.get("/products", {
        params: { search: term, limit: 5 },
        signal
    });
    return response.data.data;
};
export {
    searchProducts,
    getCategories,
    suggestProducts
};