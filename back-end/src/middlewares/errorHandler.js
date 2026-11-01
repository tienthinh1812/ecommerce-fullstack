const errorHandler = (err, req, res, next) => {
    if (res.headerSent) return next(err);
    if (err.type === "entity.parse.failed") {
        return res.status(400).json({
            success: false,
            message: "JSON khong hop le"
        });
    }
    if (err.code === "ER_DUP_ENTRY") {
        return res.status(409).json({
            success: false,
            message: "Email hoac so dien thoai da ton tai"
        });
    }
    console.error(err);
    return res.status(500).json({
        success: false,
        message: "Loi he thong"
    });
};
module.exports = errorHandler;