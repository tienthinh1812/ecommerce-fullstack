const { randomUUID } = require("crypto");
const model = require("../models/orderWorkflowModel");
const payments = require("../models/paymentModel");
const withTransaction = require("../utils/withTransaction");
const { fail } = require("../utils/catalogHelpers");

const mockEnabled = () => {
    if (process.env.NODE_ENV === "production" || process.env.ENABLE_MOCK_PAYMENT !== "true") {
        fail(403, "Thanh toán mô phỏng đang tắt");
    }
};

const isMethod = (payment, name) =>
    String(payment?.method || "").toUpperCase() === name;

const ownOrder = async (db, id, userId) => {
    const order = await model.lock(db, id);
    if (!order || order.user_id !== userId) fail(404, "Không tìm thấy đơn của bạn");
    return order;
};

const snapshot = async (db, order) => {
    const attempts = await payments.attempts(db, order.id);
    return {
        order_id: order.id,
        payment_method: attempts[0]?.method ?? null,
        order_status: order.status,
        payment_status: attempts[0]?.status ?? null,
        total_amount: order.total_amount,
        attempts,
    };
};

const list = (id, userId) =>
    withTransaction(async (db) => {
        const order = await ownOrder(db, id, userId);
        return snapshot(db, order);
    });

const management = (id) =>
    withTransaction(async (db) => {
        const order = await model.lock(db, id);
        if (!order) fail(404, "Không tìm thấy đơn hàng");
        return snapshot(db, order);
    });

const create = (id, userId) =>
    withTransaction(async (db) => {
        mockEnabled();
        const order = await ownOrder(db, id, userId);
        const [latest] = await payments.attempts(db, id);
        if (
            !isMethod(latest, "SIMULATED") ||
            order.status !== "pending" ||
            !["pending", "failed"].includes(latest.status)
        ) {
            fail(409, "Đơn không thể tạo phiên thanh toán mô phỏng");
        }

        const existing = await payments.pending(db, id);
        if (existing?.transaction_code) return existing;

        const code = `SIM-${randomUUID()}`;
        if (existing) {
            // placeholder row created at checkout: give it a transaction code
            await payments.assignCode(db, existing.id, code);
            return { ...existing, transaction_code: code };
        }
        const method = await db.execute(
            `SELECT id, code, name FROM payment_methods WHERE code = 'SIMULATED' AND status = 'ACTIVE'`,
        );
        if (!method[0][0]) fail(409, "Phương thức thanh toán không còn khả dụng");
        return payments.insert(db, order, method[0][0], code, "pending");
    });

const simulate = (id, code, status, actorId) =>
    withTransaction(async (db) => {
        mockEnabled();
        const result = String(status).toLowerCase();
        if (!["success", "failed"].includes(result)) fail(400, "Trạng thái không hợp lệ");

        const order = await model.lock(db, id);
        if (!order) fail(404, "Không tìm thấy đơn hàng");
        const attempt = await payments.lock(db, id, code);
        if (!attempt) fail(404, "Không tìm thấy giao dịch của đơn");

        if (!isMethod(attempt, "SIMULATED") || Number(attempt.amount) !== Number(order.total_amount)) {
            fail(409, "Thông tin giao dịch không khớp đơn");
        }
        if (attempt.status === result) return { id: attempt.id, status: result };
        if (attempt.status !== "pending" || order.status !== "pending") {
            fail(409, "Giao dịch đã kết thúc hoặc đơn không còn chờ thanh toán");
        }

        await payments.result(db, attempt.id, result);
        if (result === "success") {
            // order stays "pending" (= waiting for manager to confirm); log it for audit
            await model.history(db, order, order.status, actorId, "Thanh toán mô phỏng thành công");
        }
        return { id: attempt.id, status: result };
    });

const collectCod = (id) =>
    withTransaction(async (db) => {
        const order = await model.lock(db, id);
        if (!order) fail(404, "Không tìm thấy đơn hàng");

        const [latest] = await payments.attempts(db, id);
        if (!isMethod(latest, "COD")) fail(409, "Đây không phải đơn COD");
        if (latest.status === "success") return { id, payment_status: "success" };
        if (order.status !== "shipping" || !["pending", "failed"].includes(latest.status)) {
            fail(409, "Chỉ ghi nhận COD khi đang giao hàng và chưa thu tiền");
        }

        const existing = await payments.pending(db, id);
        if (existing) {
            await payments.result(db, existing.id, "success");
            if (!existing.transaction_code) await payments.assignCode(db, existing.id, `COD-${id}`);
        } else {
            const [methodRows] = await db.execute(
                `SELECT id, code, name FROM payment_methods WHERE code = 'COD' AND status = 'ACTIVE'`,
            );
            if (!methodRows[0]) fail(409, "Phương thức COD không còn khả dụng");
            await payments.insert(db, order, methodRows[0], `COD-${id}`, "success");
        }
        return { id, payment_status: "success" };
    });

module.exports = {
    list,
    management,
    create,
    simulate,
    collectCod
};