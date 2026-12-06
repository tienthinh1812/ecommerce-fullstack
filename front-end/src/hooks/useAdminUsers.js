import { useEffect } from "react";
import { useAuth } from "../contexts/AuthContext";
import useRequest from "./useRequest";
import { listAdminUsers, getAdminUser } from "../services/adminUserService";

const load = (key, page, signal) => {
    const [kind, token, value] = JSON.parse(key);
    return kind === "list"
        ? listAdminUsers(value, page, token, signal)
        : getAdminUser(value, token, signal);
};

const useAdminUsers = (kind, value, page = 1) => {
    const { signOut } = useAuth();
    const token = sessionStorage.getItem("greenshop.accessToken");
    const result = useRequest(load, JSON.stringify([kind, token, value]), page);

    useEffect(() => {
        if (!token || [401, 403].includes(result.error?.response?.status)) signOut();
    }, [token, result.error, signOut]);

    return result;
};

export default useAdminUsers;
