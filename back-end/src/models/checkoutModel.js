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
const listPayments = async () => {
    const [rows] = await pool.execute(
        `SELECT id, code, name FROM payment_methods
         WHERE status = 'ACTIVE' AND code IN ('COD', 'SIMULATED')
         ORDER BY id`
    );
    return rows.filter((method) => method.code !== 'SIMULATED' || paymentMethods.mockOn());
};

const lockShipping = async (db, id) => {
    const [rows] = await db.execute(
        `SELECT id, base_fee FROM shipping_methods
      WHERE id = ? AND status = 'ACTIVE' FOR UPDATE`,
        [id]
    );
    return rows[0];
};

const lockPayment = async (db, code) => {
    if (!paymentMethods.supported(code) || (code === 'SIMULATED' && !paymentMethods.mockOn())) return null;
    const [rows] = await db.execute(
        `SELECT id, code, name FROM payment_methods
         WHERE code = ? AND status = 'ACTIVE' FOR UPDATE`,
        [code]
    );
    return rows[0] || null;
};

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