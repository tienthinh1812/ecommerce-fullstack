const model = require("../models/addressModel");
const { parseId } = require("../utils/catalogHelpers")
const { bodyAddress } = require("../utils/addressValidation");

const save = async (body, userId, id = null) => {
    const addresses = await model.address(userId);
    if (id !== null && !addresses.some((row) => row.id === Number(id))) {
        const error = new Error("Không tìm thấy địa chỉ");
        error.statusCode = 404;
        throw error;
    }
    if (body.is_default === 1) {
        await Promise.all(
            addresses
                .filter((row) => id === null || row.id !== Number(id))
                .map((row) => model.changeDefault(0, row.id, userId))
        );
    }
    return id
        ? model.update(body, userId, id)
        : model.insert(body, userId);
};

const get = async (req, res) => {
    res.json({ success: true, data: await model.address(req.user.id) });
}

const add = async (req, res) => {
    res.json({ success: true, data: await save(bodyAddress(req.body), req.user.id) })
}


const update = async (req, res) => {
    res.json({ success: true, data: await save(bodyAddress(req.body), req.user.id, req.params.id) })
}

module.exports = { get, add, update }