const service = require("../services/orderWorkflowService");
const v = require("../utils/workflowValidation");
const { parseId } = require("../utils/catalogHelpers");
const managementOrderQuery = require("../utils/managementOderQuery");

const list = async (req, res) => {
    const filters = managementOrderQuery.read(req.query);
    res.json({ success: true, data: await service.list(filters) });
};

const detail = async (req, res) => {
    const data = await service.detail(parseId(req.params.id));
    res.json({ success: true, data });
};

const change = async (req, res) => {
    v.object(req.body, ["order_status"]);
    const raw = typeof req.body.order_status === "string"
        ? req.body.order_status.trim().toLowerCase()
        : req.body.order_status;
    const status = v.choice(raw, ["confirmed", "shipping", "completed"]);
    const data = await service.change(parseId(req.params.id), status, req.user.id);
    res.json({ success: true, data });
};

const cancel = async (req, res) => {
    v.object(req.body, ["reason"]);
    const data = await service.cancel(
        parseId(req.params.id),
        req.user,
        v.text(req.body.reason, 1000)
    );
    res.json({ success: true, data });
};

module.exports = {
    list,
    detail,
    change,
    cancel
};