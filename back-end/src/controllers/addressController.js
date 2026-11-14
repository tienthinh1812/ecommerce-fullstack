const model = require("../models/addressModel");
const { parseId } = require("../utils/catalogHelpers")
const { bodyAddress } = require("../utils/addressValidation");

const save = async (body, userId, id = null) => {
    try {
        const addresses = await model.address(userId);
        if (body.is_default = 1) {
            await addresses.map((row) => {
                 if (parseId(id) !== row.id)
                    model.changeDefault(0, row.id)
             })
        }
        const result = id ? await model.update(body, userId, id)
            : await model.insert(body, userId)
        return result
    } catch (error) {
        console.log(error)
    }
}

const get = async (req, res) => {
    res.json({ success: true, data: await model.address(req.user.id) });
}

const add = async (req, res) => {
    res.json({success: true, data: await save(bodyAddress(req.body), req.user.id)})
}

const update = async (req, res) => {
    res.json({success:true, data: await save(bodyAddress(req.body), req.user.id, req.params.id)})
}

module.exports = {get, add, update}