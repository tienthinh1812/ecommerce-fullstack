import api from "./api"

const auth = (token) => ({
    headers: { Authorization: `Bearer ${token}` }
});

const loadAddresses = async (token, signal) => {
    const response = await api.get("/address", {
        ...auth(token),
        signal
    });
    return response.data.data;
}

export { loadAddresses }