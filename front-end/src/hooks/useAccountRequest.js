import { useEffect } from "react";
import { useAuth } from "../contexts/AuthContext";
import { loadCatalog, loadEditor } from "../services/managementService";
import useRequest from "./useRequest";
import { getOrder, listOrders, loadCheckout } from "../services/orderService";
import { loadAddresses } from "../services/addressesService";

const readers = {
    catalog: (token, _id, _page, signal) => loadCatalog(token, signal),
    editor: (token, id, _page, signal) => loadEditor(token, id, signal),
    checkout: (token, _id, _page, signal) => loadCheckout(token, signal),
    order: (token, id, _page, signal) => getOrder(id, token, signal),
    address: (token, _id, _page, signal) => loadAddresses(token, signal),
    orders: (token, _id, page, signal) => listOrders(page, token, signal)
};

const load = (key, page, signal) => {
    const [kind, token, id] = JSON.parse(key);
    return readers[kind](token, id, page, signal);
};

const useAccountRequest = (kind, id = null, page = 1) => {
    const { signOut } = useAuth();
    const token = sessionStorage.getItem("greenshop.accessToken");
    const key = JSON.stringify([kind, token, id]);
    const result = useRequest(load, key, page);


    useEffect(() => {
        if (!token || result.error?.response?.status === 401) signOut();
    }, [token, result.error, signOut]);

    return result;
};

export default useAccountRequest;
