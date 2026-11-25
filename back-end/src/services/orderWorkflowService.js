const model = require("../models/orderWorkflowModel");
const withTransaction = require("../utils/withTransaction");
const { fail } = require("../utils/catalogHelpers");

const nextStatus = {
    pending: "confirmed",
    confirmed: "shipping",
    shipping: "completed",
};

const isCod = (payment) => String(payment?.method || "").toUpperCase() === "COD";

const list = (page, limit) =>
    withTransaction((db) => model.list(db, page, limit));

const detail = (id) =>
    withTransaction(async (db) => {
        const order = await model.detail(db, id);
        if (!order) fail(404, "Không tìm thấy đơn hàng");
        return order;
    });

const change = (id, status, actorId) =>
    withTransaction(async (db) => {
        const order = await model.lock(db, id);
        if (!order) fail(404, "Không tìm thấy đơn hàng");
        if (order.status === status) return { id, order_status: status };
        if (nextStatus[order.status] !== status) {
            fail(409, "Không được bỏ bước hoặc lùi trạng thái đơn");
        }

        // COD: only needs to be paid before "completed". Other methods: paid before any step.
        const payment = await model.latestPayment(db, id);
        const paid = payment?.status === "success";
        if ((!isCod(payment) || status === "completed") && !paid) {
            fail(409, "Đơn chưa thanh toán");
        }

        await model.change(db, id, status);
        await model.history(db, order, status, actorId, "Manager cập nhật đơn");
        return { id, order_status: status };
    });

const cancel = (id, actor, reason) =>
    withTransaction(async (db) => {
        const order = await model.lock(db, id);
        if (!order || (actor.role === "CUSTOMER" && order.user_id !== actor.id)) {
            fail(404, "Không tìm thấy đơn hàng");
        }
        if (order.status === "cancelled") {
            return { id, order_status: "cancelled" };
        }

        const payment = await model.latestPayment(db, id);
        const canCancelStatus = ["pending", "confirmed"].includes(order.status);
        const canCancelPayment = !payment || ["pending", "failed"].includes(payment.status);
        if (!canCancelStatus || !canCancelPayment) {
            fail(409, "Chỉ hủy đơn chưa xử lý và chưa thanh toán thành công");
        }

        await model.cancelAttempts(db, id);
        for (const item of await model.items(db, id)) {
            await model.restore(db, item.product_id, item.quantity);
        }
        await model.change(db, id, "cancelled");
        await model.history(db, order, "cancelled", actor.id, reason || "Hủy đơn");
        return { id, order_status: "cancelled" };
    });

module.exports = {
    list,
    detail,
    change,
    cancel
};