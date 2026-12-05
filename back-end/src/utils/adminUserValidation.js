const v = require("./workflowValidation");
const { fail } = require("./catalogHelpers");
const { validRegister } = require("./authValidation");

const roles = ["CUSTOMER", "MANAGER", "ADMIN"];
const statuses = ["ACTIVE", "LOCKED", "DISABLED"];

const query = (input) => {
    const paging = v.page(input, ["q", "role", "status"]);
    const read = (key) => {
        const value = input[key];
        if (value === undefined || value === "") return null;
        if (typeof value !== "string") fail(400, "Query phải là chuỗi đơn");
        return value.trim() || null;
    };
    const q = read("q");
    const role = read("role");
    const status = read("status");
    if (q && [...q].length > 100) fail(400, "Từ khóa tối đa 100 ký tự");
    if (role && !roles.includes(role)) fail(400, "Vaai trò không hợp lệ");
    if (status && !statuses.includes(status)) fail(400, "Trạng thái không hợp lệ");
    return { ...paging, q, role, status };
};

const manager = (body) => {
    if (!validRegister(body)) fail(400, "Kiểm tra tên email điện thoại và mật khẩu");
    return {
        full_name: body.full_name.trim(),
        email: body.email.trim().toLowerCase(),
        phone: body.phone.trim(),
        password: body.password
    };
};

module.exports = { query, manager, roles, statuses };
