const checkoutBody = (form, cart, shipping) => {
    const fields = new FormData(form);
    const read = (key) => String(fields.get(key) ?? "").trim();
    const address = read("address")
    const fail = (message) => { throw new Error(message); };
    if (!address) fail("Hãy chọn địa chỉ nhận hàng.");
    if (!shipping || !cart.can_checkout) fail("Hãy kiểm tra lại giỏ và vận chuyển.");
    if (fields.get("confirmed") !== "yes") fail("Cần xác nhận thông tin đặt hàng.");
    return {
        cart_item_ids: cart.items.map((item) => Number(item.id)),
        address_id: Number(address), shipping_method_id: Number(shipping.id),
        payment_method: "COD"
    };
};
export default checkoutBody;