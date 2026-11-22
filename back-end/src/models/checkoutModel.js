const pool = require("../config/database");
const paymentMethods = require("../utils/paymentMethods");

const listShipping = async () => {
    const [rows] = await pool.execute(
        `SELECT id, name, base_fee, estimated_days
       FROM shipping_methods
      WHERE status = 'ACTIVE'
      ORDER BY id`
    );
    return rows;
};

// Không có bảng payment_methods, danh sách lấy từ utils/paymentMethods.js
const listPayments = async () => paymentMethods.active();

const lockShipping = async (db, id) => {
    const [rows] = await db.execute(
        `SELECT id, base_fee FROM shipping_methods
      WHERE id = ? AND status = 'ACTIVE' FOR UPDATE`,
        [id]
    );
    return rows[0];
};

// Không có dòng nào để khóa; chỉ kiểm tra mã đang hoạt động.
const lockPayment = async (db, code) =>
    paymentMethods.active().find((m) => m.code === code);

const findAddress = async (db, userId, addressId) => {
    const [rows] = await db.execute(
        `SELECT id FROM addresses WHERE id = ? AND user_id = ?`,
        [addressId, userId]
    );
    return rows[0];
};
module.exports = {
    listShipping,
    listPayments,
    lockShipping,
    lockPayment,
    findAddress
};