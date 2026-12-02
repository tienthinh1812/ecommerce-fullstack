const service = require("../services/imageService");

const upload = async (req, res) => {
    const data = await service.upload(req.file);
    res.status(201).json({ success: true, data });
};

module.exports = { upload };
