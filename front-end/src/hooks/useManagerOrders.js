import { useEffect } from "react";
import { useAuth } from "../contexts/AuthContext";
import useRequest from "./useRequest";
import { listManagerOrders, getManagerOrder }
    from "../services/managerOrderService";
const load = (key, page, signal) => {
    const [kind, token, argument] = JSON.parse(key);
    return kind === "list"
        ? listManagerOrders(argument, page, token, signal)
        : getManagerOrder(argument, token, signal);
};
const useManagerOrders = (kind, argument, page = 1) => {
    const { signOut } = useAuth();
    const token = sessionStorage.getItem("greenshop.accessToken");
    const key = JSON.stringify([kind, token, argument]);
    const result = useRequest(load, key, page);
    useEffect(() => {
        if (!token || result.error?.response?.status === 401) signOut();
    }, [token, result.error, signOut]);
    return result;
};
export default useManagerOrders;