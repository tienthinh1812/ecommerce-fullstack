const multer = require("multer");

const receive = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 5 * 1024 * 1024, files: 1, fields: 0, parts: 1 }
}).single("image");

const productImage = (req, res, next) => {
    receive(req, res, (error) => {
        if (!error) return next();
        const message = error.code === "LIMIT_FILE_SIZE"
            ? "Ảnh tối đa 5 MB" : "Chỉ gửi một tệp với field image";
        return next(Object.assign(new Error(message), { statusCode: 400 }));
    });
};

module.exports = productImage;
