const getCartItemCount = (items) => {
    if (!Array.isArray(items)) return 0;

    return items.reduce((total, item) => {
        const quantity = Number(item?.quantity);
        return total + (Number.isFinite(quantity) && quantity > 0 ? quantity : 0);
    }, 0);
};

export { getCartItemCount };