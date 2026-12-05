const service = require("../services/adminUserService");
const validation = require("../utils/adminUserValidation");
const v = require("../utils/workflowValidation");
const { parseId } = require("../utils/catalogHelpers");

const list = async (req, res) => {
    const data = await service.list(validation.query(req.query));
    res.json({ success: true, data });
};

const detail = async (req, res) => {
    const data = await service.detail(parseId(req.params.id));
    res.json({ success: true, data });
};

const changeRole = async (req, res) => {
    v.object(req.body, ["role"]);
    const role = v.choice(req.body.role, validation.roles);
    const data = await service.change(parseId(req.params.id), Number(req.user.id), "role", role);
    res.json({ success: true, data });
};

const changeStatus = async (req, res) => {
    v.object(req.body, ["status"]);
    const status = v.choice(req.body.status, validation.statuses);
    const data = await service.change(parseId(req.params.id), Number(req.user.id), "status", status);
    res.json({ success: true, data });
};

const createManager = async (req, res) => {
    const body = validation.manager(req.body);
    const data = await service.createManager(Number(req.user.id), body);
    res.status(201).json({ success: true, data });
};

module.exports = { list, detail, changeRole, changeStatus, createManager };
