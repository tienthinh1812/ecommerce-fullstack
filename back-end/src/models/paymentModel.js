const attempts = async (db, orderId) => {
    const [rows] = await db.execute(
        `SELECT id, method, transaction_code, amount, status, paid_at
       FROM payments
      WHERE order_id = ?
      ORDER BY id DESC`,
        [orderId]
    );
    return rows;
};

const pending = async (db, orderId) => {
    const [rows] = await db.execute(
        `SELECT id, method, transaction_code, amount, status
       FROM payments
      WHERE order_id = ? AND status = 'pending'
      ORDER BY id DESC
      LIMIT 1
      FOR UPDATE`,
        [orderId]
    );
    return rows[0];
};

const insert = async (db, order, method, code, status) => {
    const [result] = await db.execute(
        `INSERT INTO payments (order_id, method, transaction_code, amount, status, paid_at, payment_method_id)
     VALUES (?, ?, ?, ?, ?, IF(? = 'success', NOW(), NULL), ?)`,
        [order.id, method.code, code, order.total_amount, status, status, method.id]
    );
    return {
        id: result.insertId,
        method: method.code,
        payment_method_id: method.id,
        transaction_code: code,
        amount: order.total_amount,
        status,
    };
};

const lock = async (db, orderId, code) => {
    const [rows] = await db.execute(
        `SELECT * FROM payments WHERE order_id = ? AND transaction_code = ? FOR UPDATE`,
        [orderId, code]
    );
    return rows[0];
};

const result = async (db, id, status) => {
    await db.execute(
        `UPDATE payments
        SET status = ?, paid_at = IF(? = 'success', NOW(), NULL)
      WHERE id = ?`,
        [status, status, id]
    );
};
const assignCode = async (db, id, code) => {
    await db.execute(`UPDATE payments SET transaction_code = ? WHERE id = ?`, [code, id]);
};
module.exports = {
    attempts,
    pending,
    insert,
    lock,
    result,
    assignCode
};