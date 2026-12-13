const userRoles = ["CUSTOMER", "MANAGER", "ADMIN"];
const userStatuses = ["ACTIVE", "LOCKED", "DISABLED"];

const roleNames = { CUSTOMER: "Khách hàng", MANAGER: "Quản lý", ADMIN: "Quản trị" };
const statusNames = { ACTIVE: "Hoạt động", LOCKED: "Đã khóa", DISABLED: "Vô hiệu hóa" };

const userRoleLabel = (value) => roleNames[value] ?? value;
const userStatusLabel = (value) => statusNames[value] ?? value;
const dateText = (value) => String(value ?? "").replace("T", " ").replace(/\.\d+Z$/, " UTC");

const readAdminFilters = (params) => {
    const keys = ["q", "role", "status", "page"];
    if ([...params.keys()].some((key) => !keys.includes(key) ||
        params.getAll(key).length > 1)) throw new Error("URL có tham số lạ hoặc bị lặp.");
    const raw = params.get("page") ?? "1";
    if (!/^[1-9]\d*$/.test(raw) || Number(raw) > 1000000) {
        throw new Error("Trang phải là số nguyên từ 1 đến 1000000.");
    }
    const filters = Object.fromEntries(["q", "role", "status"].map((key) =>
        [key, (params.get(key) ?? "").trim()]).filter(([, value]) => value));
    if ([...(filters.q ?? "")].length > 100) throw new Error("Từ khóa tối đa 100 ký tự.");
    if (filters.role && !userRoles.includes(filters.role)) throw new Error("Vai trò không hợp lệ.");
    if (filters.status && !userStatuses.includes(filters.status)) throw new Error("Trạng thái không hợp lệ.");
    return { filters, page: Number(raw) };
};

export {
    userRoles,
    userStatuses,
    userRoleLabel,
    userStatusLabel,
    dateText,
    readAdminFilters
};
