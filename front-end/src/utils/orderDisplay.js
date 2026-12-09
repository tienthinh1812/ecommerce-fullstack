const orderNames = {
    PENDING_PAYMENT: "Chờ thanh toán",
    PENDING_CONFIRMATION: "Chờ xác nhận",
    CONFIRMED: "Đã xác nhận", PROCESSING: "Đang xử lý",
    SHIPPING: "Đang giao", DELIVERED: "Đã giao",
    COMPLETED: "Hoàn tất", CANCELLED: "Đã hủy"
};
const paymentNames = {
    UNPAID: "Chưa thanh toán", PAID: "Đã thanh toán", FAILED: "Thanh toán lỗi"
};
const orderLabel = (value) => orderNames[value] ?? value;
const paymentLabel = (value) => paymentNames[value] ?? value;
const canCancel = (order) => ["PENDING_PAYMENT", "PENDING_CONFIRMATION",
    "CONFIRMED"].includes(order.order_status) &&
    ["UNPAID", "FAILED"].includes(order.payment_status);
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

export { orderLabel, paymentLabel, canCancel, dateText, previewTotal };