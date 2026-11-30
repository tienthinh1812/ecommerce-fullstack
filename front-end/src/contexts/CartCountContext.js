import { createContext, useContext } from "react";

const CartCountContext = createContext(null);

const useCartCount = () => {
    const value = useContext(CartCountContext);
    if (!value) throw new Error("useCartCount requires CartCountProvider");
    return value;
};

export { CartCountContext, useCartCount };
