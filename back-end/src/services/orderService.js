const { randomUUID } = require("crypto");
const withTransaction = require("../utils/withTransaction");
const cart = require("../models/commerceModel");
const orders = require("../models/orderModel");
const checkout = require("../models/checkoutModel");
const payments = require("../models/paymentModel");
const { unavailable } = require("./cartService");
const { fail } = require("../utils/catalogHelpers");
const { cents, money } = require("../utils/orderMoney");

const create = (userId, body) => withTransaction(async (db) => {
    const rows = await cart.allItems(db, userId);
    const selected = rows.filter(row => body.cart_item_ids.includes(row.id));

    if (selected.length !== body.cart_item_ids.length) {
        fail(409, "Giỏ đã thay đổi hoặc có dòng không thuộc giỏ của bạn");
    }
    const lines = [];
    let subtotal = 0n;

    for (const row of selected) {
        const product = await cart.lockProduct(db, row.product_id);
        const reason = unavailable(product, row.quantity);
        if (reason) fail(409, reason);
        const lineTotal = money(cents(product.price) * BigInt(row.quantity));
        subtotal += cents(lineTotal);
        lines.push({ product, quantity: row.quantity, lineTotal });
    }

    const shipping = await checkout.lockShipping(db, body.shipping_method_id);
    const payment = await checkout.lockPayment(db, body.payment_method);
    if (!shipping || !payment) fail(409, "Vận chuyển hoặc thanh toán không khả dụng");

    const address = await checkout.findAddress(db, userId, body.address_id);
    if (!address) fail(400, "Địa chỉ giao hàng không hợp lệ");

    const totals = {
        subtotal: money(subtotal),
        shipping_fee: shipping.base_fee,
        total_amount: money(subtotal + cents(shipping.base_fee))
    };

    const code = `ORD-${randomUUID()}`;
    const status = "pending";

    const orderBody = {
        ...body,
        shipping_method_id: shipping.id,
        payment_method_id: payment.id,
    };
    const id = await orders.insert(db, userId, orderBody, totals, code, status);

    for (const line of lines) {
        await orders.addItem(db, id, line.product, line.quantity, line.lineTotal);
    }
    await payments.insert(
        db,
        { id, total_amount: totals.total_amount },
        payment,
        null,
        "pending"
    );

    await orders.beginHistory(db, id, userId, status);
    await cart.removeItems(db, userId, body.cart_item_ids);

    return {
        id,
        order_code: code,
        ...totals,
        discount_amount: "0.00",
        order_status: status,
        payment_status: "pending"
    };
});

const list = (userId, page, limit) => orders.list(userId, page, limit)

const detail = (userId, id) => withTransaction(async (db) => {
    const order = await orders.detail(db, userId, id);

    if (!order) fail(404, "Không tìm thấy đơn hàng của bạn");
    return order;
})

module.exports = { create, list, detail }