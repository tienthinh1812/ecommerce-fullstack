const v = require("./workflowValidation");
const { fail } = require("./catalogHelpers");
const statuses = ["PENDING_PAYMENT", "PENDING_CONFIRMATION", "CONFIRMED",
    "PROCESSING", "SHIPPING", "DELIVERED", "COMPLETED", "CANCELLED"];
const date = (value) => {
    if (value === undefined || value === "") return null;
    if (typeof value !== "string" || !/^20\d{2}-\d{2}-\d{2}$/.test(value)) {
        fail(400, "Ngày cần đúng YYYY-MM-DD trong năm 2000–2099");
    }
    const parsed = new Date(`${value}T00:00:00Z`);
    if (Number.isNaN(parsed.getTime()) ||
        parsed.toISOString().slice(0, 10) !== value) fail(400, "Ngày không tồn tại");
    return value;
};
const read = (query) => {
    const paging = v.page(query, ["q", "status", "payment", "from", "to"]);
    const optional = (key) => {
        const value = query[key];
        if (value === undefined || value === "") return null;
        if (typeof value !== "string") fail(400, "Query phải là một chuỗi đơn");
        return value.trim() || null;
    };
    const q = optional("q");
    if (q && [...q].length > 50) fail(400, "Mã tìm kiếm tối đa 50 ký tự");
    const status = optional("status");
    const payment = optional("payment");
    if (status && !statuses.includes(status)) fail(400, "Trạng thái không hợp lệ");
    if (payment && !["COD", "SIMULATED"].includes(payment)) {
        fail(400, "Phương thức thanh toán không hợp lệ");
    }
    const from = date(query.from);
    const to = date(query.to);
    if (from && to && from > to) fail(400, "Ngày bắt đầu không được sau ngày kết thúc");
    return { ...paging, q: q || null, status, payment, from, to };
};
module.exports = { read };