const orderNames = {
    pending: "Chờ xác nhận", confirmed: "Đã xác nhận", shipping: "Đang giao",
    completed: "Hoàn tất", cancelled: "Đã hủy"
};
const paymentNames = {
    pending: "Chưa thanh toán", success: "Đã thanh toán",
    failed: "Thanh toán lỗi", refunded: "Đã hoàn tiền"
};
const attemptNames = {
    pending: "Đang chờ", success: "Thành công", failed: "Thất bại", refunded: "Đã hoàn tiền"
};
const methodNames = { COD: "Thanh toán khi nhận hàng", SIMULATED: "Thanh toán mô phỏng" };
const key = (value) => String(value ?? "").toLowerCase();
const attemptLabel = (value) => attemptNames[key(value)] ?? value;
const methodLabel = (value) => methodNames[String(value ?? "").toUpperCase()] ?? value ?? "Chưa có";
const orderLabel = (value) => orderNames[key(value)] ?? value;
const paymentLabel = (value) => paymentNames[key(value)] ?? value ?? "Chưa có thanh toán";
const canCancel = (order) => ["pending", "confirmed"].includes(key(order.order_status)) &&
    (!order.payment_status || ["pending", "failed"].includes(key(order.payment_status)));
const isCompleted = (order) => key(order.order_status) === "completed";
const dateText = (value) => String(value ?? "").replace("T", " ")
    .replace(/\.\d+Z$/, " UTC");
const previewTotal = (subtotal, fee) => {
    const cents = (value) => {
        const [whole, decimal = ""] = String(value).split(".");
        return BigInt(whole) * 100n + BigInt(decimal.padEnd(2, "0"));
    };
    const sum = cents(subtotal) + cents(fee);
    return `${sum / 100n}.${String(sum % 100n).padStart(2, "0")}`;
};

export { orderLabel, paymentLabel, attemptLabel, methodLabel, canCancel, isCompleted, dateText, previewTotal };