import api from "./api";

const auth = (token) => ({ headers: { Authorization: `Bearer ${token}` } });

const loadCatalog = async (token, signal) => {
    const [products, categories] = await Promise.all([
        api.get("/management/products", { ...auth(token), signal }),
        api.get("/management/categories", { ...auth(token), signal })
    ]);
    return { products: products.data.data, categories: categories.data.data };
};

// id === null: form thêm mới, chỉ cần danh sách danh mục.
const loadEditor = async (token, id, signal) => {
    const [categories, response] = await Promise.all([
        api.get("/management/categories", { ...auth(token), signal }),
        id === null
            ? Promise.resolve(null)
            : api.get(`/management/products/${id}`, { ...auth(token), signal })
    ]);
    return { categories: categories.data.data, product: response?.data.data ?? null };
};

const saveProduct = async (id, body, token) => {
    const response = id === null
        ? await api.post("/products", body, auth(token))
        : await api.put(`/products/${id}`, body, auth(token));
    return response.data.data;
};

const changeProductStatus = async (id, status, token) => {
    await api.patch(`/products/${id}/status`, { status }, auth(token));
};

// Back-end đặt sản phẩm về trạng thái inactive, không xóa vật lý.
const stopProduct = async (id, token) => {
    await api.delete(`/products/${id}`, auth(token));
};

const saveCategory = async (id, body, token) => {
    const response = id === null
        ? await api.post("/categories", body, auth(token))
        : await api.put(`/categories/${id}`, body, auth(token));
    return response.data.data;
};

const removeCategory = async (id, token) => {
    await api.delete(`/categories/${id}`, auth(token));
};

const uploadImage = async (file, token) => {
    const body = new FormData();
    body.append("image", file);
    const response = await api.post("/management/uploads", body, auth(token));
    return response.data.data.url;
};

export {
    loadCatalog, loadEditor, saveProduct, changeProductStatus,
    stopProduct, saveCategory, removeCategory, uploadImage
};
