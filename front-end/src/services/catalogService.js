import api from "./api"

const listProducts = async (page, signal) => {
    const response = await api.get("/products", {
        params: { page, limit: 8 }, signal
    })
    return response.data;
}

const getProduct = async (id, signal) => {
    const response = await api.get(`/products/${id}`, { signal });

    return response.data.data;
}

export { listProducts, getProduct }