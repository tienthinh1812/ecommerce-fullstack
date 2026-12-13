import { useCallback, useEffect, useMemo, useState } from "react";
import { CartCountContext } from "./CartCountContext";
import { useAuth } from "./AuthContext";
import { getCart } from "../services/cartService";
import { getCartItemCount } from "../utils/cartUtils";

const storageKey = "greenshop.accessToken";

const CartCountProvider = ({ children }) => {
    const { user } = useAuth();
    const userId = user?.id ?? null;
    const isCustomer = user?.role === "CUSTOMER";
    const [stored, setStored] = useState({ id: null, count: 0 });
    const [attempt, setAttempt] = useState(0);

    useEffect(() => {
        if (!isCustomer) return;
        const token = sessionStorage.getItem(storageKey);
        if (!token) return;
        const controller = new AbortController();
        getCart(token, null, controller.signal)
            .then((cart) => {
                if (!controller.signal.aborted) {
                    setStored({ id: userId, count: getCartItemCount(cart.items) });
                }
            })
            .catch(() => { });
        return () => controller.abort();
    }, [isCustomer, userId, attempt]);

    const setCount = useCallback(
        (count) => setStored({ id: userId, count }), [userId]
    );
    const refresh = useCallback(() => setAttempt((value) => value + 1), []);

    const count = isCustomer && stored.id === userId ? stored.count : 0;
    const value = useMemo(
        () => ({ count, setCount, refresh }), [count, setCount, refresh]
    );

    return (
        <CartCountContext.Provider value={value}>
            {children}
        </CartCountContext.Provider>
    );
};

export default CartCountProvider;
