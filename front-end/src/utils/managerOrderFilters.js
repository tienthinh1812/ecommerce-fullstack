const orderStatuses = ["PENDING_PAYMENT", "PENDING_CONFIRMATION", "CONFIRMED",
    "PROCESSING", "SHIPPING", "DELIVERED", "COMPLETED", "CANCELLED"];
const filterKeys = ["q", "status", "payment", "from", "to"];
const readManagerFilters = (params) => {
    const allowed = [...filterKeys, "page"];
    if ([...params.keys()].some((key) => !allowed.includes(key) ||
        params.getAll(key).length !== 1)) throw new Error("URL có query lạ hoặc lặp.");
    const raw = params.get("page") ?? "1";
    if (!/^[1-9]\d*$/.test(raw) || Number(raw) > 1000000) {
        throw new Error("Trang phải là số nguyên từ 1 đến 1000000.");
    }
    const filters = Object.fromEntries(filterKeys.map((key) =>
        [key, (params.get(key) ?? "").trim()]).filter(([, value]) => value));
    if ([...(filters.q ?? "")].length > 50) throw new Error("Mã tối đa 50 ký tự.");
    if (filters.status && !orderStatuses.includes(filters.status)) {
        throw new Error("Trạng thái không hợp lệ.");
    }
    if (filters.payment && !["COD", "SIMULATED"].includes(filters.payment)) {
        throw new Error("Phương thức thanh toán không hợp lệ.");
    }
    for (const key of ["from", "to"]) {
        const value = filters[key];
        if (!value) continue;
        const date = new Date(`${value}T00:00:00Z`);
        if (!/^20\d{2}-\d{2}-\d{2}$/.test(value) || Number.isNaN(date.getTime()) ||
            date.toISOString().slice(0, 10) !== value) {
            throw new Error("Ngày phải tồn tại, đúng YYYY-MM-DD trong năm 2000–2099.");
        }
    }
    if (filters.from && filters.to && filters.from > filters.to) {
        throw new Error("Ngày bắt đầu không được sau ngày kết thúc.");
    }
    return { filters, page: Number(raw) };
};
const nextOrderStatus = (order) => {
    const next = {
        PENDING_CONFIRMATION: "CONFIRMED", CONFIRMED: "PROCESSING",
        PROCESSING: "SHIPPING", SHIPPING: "DELIVERED", DELIVERED: "COMPLETED"
    };
    const status = next[order.order_status];
    if (!status || ((order.payment_method !== "COD" || status === "COMPLETED") &&
        order.payment_status !== "PAID")) return null;
    return status;
};
export { orderStatuses, readManagerFilters, nextOrderStatus };