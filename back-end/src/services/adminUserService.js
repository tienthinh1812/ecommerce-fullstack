const bcrypt = require("bcrypt");
const model = require("../models/adminUserModel");
const withTransaction = require("../utils/withTransaction");
const { fail } = require("../utils/catalogHelpers");

const list = (filters) => withTransaction((db) => model.list(db, filters));

const detail = (id) => withTransaction(async (db) => {
    const user = await model.find(db, id);
    if (!user) fail(404, "Không tìm thấy tài khoản");
    return user;
});

const lockActor = async (db, actorId) => {
    if (!await model.lockAdminRole(db)) throw new Error("Thiếu vai trò ADMIN");
    const actor = await model.find(db, actorId, true);
    if (!actor || actor.role !== "ADMIN" || actor.status !== "ACTIVE") {
        fail(403, "Quyền Admin đã thay đổi, cần kiểm tra lại phiên");
    }
};

const change = (id, actorId, field, value) => withTransaction(async (db) => {
    await lockActor(db, actorId);
    const target = await model.find(db, id, true);
    if (!target) fail(404, "Không tìm thấy tài khoản");
    if (id === actorId) fail(409, "Không tự đổi vai trò hoặc trạng thái của mình");
    if (target[field] === value) return target;
    const removesAdmin = target.role === "ADMIN" && target.status === "ACTIVE" &&
        ((field === "role" && value !== "ADMIN") ||
            (field === "status" && value !== "ACTIVE"));
    if (removesAdmin && await model.activeAdminCount(db) <= 1) {
        fail(409, "Cần giữ ít nhất một tài khoản Admin đang hoạt động");
    }
    let stored = value;
    if (field === "role") {
        const role = await model.roleByName(db, value);
        if (!role) fail(409, "Vai trò nền chưa tồn tại");
        stored = role.id;
    }
    await model.change(db, id, field, stored);
    return model.find(db, id);
});

const createManager = async (actorId, body) => {
    const hash = await bcrypt.hash(body.password, 12);
    return withTransaction(async (db) => {
        await lockActor(db, actorId);
        const role = await model.roleByName(db, "MANAGER");
        if (!role) fail(409, "Vai trò MANAGER chưa tồn tại");
        const id = await model.insertManager(db, role.id, body, hash);
        return model.find(db, id);
    });
};

module.exports = { list, detail, change, createManager };
