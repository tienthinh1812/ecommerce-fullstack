const { fail, parseId } = require("./catalogHelpers");
const object = (body, fields, require = fields) => {
    if (!body || typeof body !== "object" || Array.isArray(body) ||
        Object.keys(body).some((key) => !fields.includes(key)) ||
        require.some((key) => !Object.hasOwn(body, key))) {
        fail(400, "Body thiếu trường hoặc có trường không được phép");
    }
}
const idNumber = value => {
    if (typeof value !== "number") fail(400, "ID trong JSON phải là number");
    return parseId(value);
}
const quantity = value => {
    if (!Number.isInteger(value) || value < 1 || value > 2147483647) {
        fail(400, "quantity phải là số nguyên dương hợp lệ");
    }
    return value;
}
const text = (value, max, field) => {
    if (typeof value !== "string" || !value.trim() || [...value.trim()].length > max) {
        fail(400, `${field} không hợp lệ`);
    }
    return value.trim();
}
const cartBody = (body, adding = false) => {
    const fields = adding ? ["product_id", "quantity"] : ["quantity"];
    object(body, fields);
    return {
        quantity: quantity(body.quantity),
        ...(adding ? { product_id: idNumber(body.product_id) } : {})
    };
}
const orderBody = (body) => {
    const fields = ["cart_item_ids", "address_id", "shipping_method_id", "payment_method"];
    object(body, fields);
    const ids = body.cart_item_ids;
    if (!Array.isArray(ids) || ids.length < 1 || ids.length > 100) {
        fail(400, "Chọn từ 1 đến 100 dòng giỏ hàng");
    }

    ids.forEach(idNumber);

    if (new Set(ids).size !== ids.length) fail(400, "cart_item_ids bị trùng");

    if (!["COD", "SIMULATED"].includes(body.payment_method)) {
        fail(400, "payment_method phải là COD hoặc SIMULATED");
    }
    return {
        cart_item_ids: ids,
        address_id: idNumber(body.address_id),
        shipping_method_id: idNumber(body.shipping_method_id),
        payment_method: body.payment_method
    }
}

module.exports = { cartBody, orderBody }

