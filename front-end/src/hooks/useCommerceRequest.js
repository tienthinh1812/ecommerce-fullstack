import { useEffect } from "react";
import { useAuth } from "../contexts/AuthContext";
import useRequest from "./useRequest";
import { getPayment, listReviews, listManagerOrders, getManagerOrder }
    from "../services/commerceService";

const load = (key, page, signal) => {
    const [kind, token, id] = JSON.parse(key);
    switch (kind) {
        case "payment": return getPayment(id, token, signal, false);
        case "managerPayment": return getPayment(id, token, signal, true);
        case "managerOrders": return listManagerOrders(page, token, signal);
        case "managerOrder": return getManagerOrder(id, token, signal);
        case "moderation": return listReviews(page, token, signal, true);
        default: return listReviews(page, token, signal, false);
    }
};

const useCommerceRequest = (kind, id = null, page = 1) => {
    const { signOut } = useAuth();
    const token = sessionStorage.getItem("greenshop.accessToken");
    const result = useRequest(load, JSON.stringify([kind, token, id]), page);

    useEffect(() => {
        if (!token || result.error?.response?.status === 401) signOut();
    }, [token, result.error, signOut]);

    return result;
};

export default useCommerceRequest;
