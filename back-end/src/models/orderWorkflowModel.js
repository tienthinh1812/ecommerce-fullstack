const lock = async (db, id) => {
    const [rows] = await db.execute(
        `SELECT * FROM orders WHERE id = ? FOR UPDATE`,
        [id]
    );
    return rows[0];
};

const list = async (db, filters) => {
    const { page, limit, q, status, payment, from, to } = filters;
    const conditions = [];
    const values = [];
    const add = (sql, value) => {
        if (value !== null) { conditions.push(sql); values.push(value); }
    };
    add("LOCATE(?, o.order_code) > 0", q);
    add("o.status = ?", status);
    add("pm.code = ?", payment);
    add("o.created_at >= ?", from);
    add("o.created_at < DATE_ADD(?, INTERVAL 1 DAY)", to);
    const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";
    const [rows] = await db.execute(`SELECT o.id, o.order_code, o.user_id, a.recipient_name, o.total_amount, o.status,
    o.created_at, pm.code AS payment_method_id, p.status as payment_status
    FROM orders o
    JOIN payments p ON p.order_id = o.id
    JOIN payment_methods pm ON pm.id = o.payment_method_id
    JOIN addresses a ON a.id = o.address_id
        ${where} ORDER BY o.id DESC LIMIT ? OFFSET ?`,
        [...values, String(limit + 1), String((page - 1) * limit)]);
    return {
        items: rows.slice(0, limit),
        pagination: { page, limit, has_next: rows.length > limit }
    };
};

const detail = async (db, id) => {
    const [rows] = await db.execute(
        `SELECT o.*, o.status AS order_status,
            a.recipient_name, a.phone, a.province, a.district, a.ward, a.street_address
       FROM orders o
       JOIN addresses a ON a.id = o.address_id
      WHERE o.id = ?`,
        [id]
    );
    if (!rows[0]) return null;

    const [items] = await db.execute(
        `SELECT oi.*, p.name AS product_name
       FROM orders_items oi
       JOIN products p ON p.id = oi.product_id
      WHERE oi.order_id = ?
      ORDER BY oi.id`,
        [id]
    );
    const [payments] = await db.execute(
        `SELECT * FROM payments WHERE order_id = ? ORDER BY id`,
        [id]
    );
    const [history] = await db.execute(
        `SELECT * FROM order_status_histories WHERE order_id = ? ORDER BY id`,
        [id]
    );

    const last = payments[payments.length - 1];
    return {
        ...rows[0],
        payment_method: last ? last.method : null,
        payment_status: last ? last.status : null,
        items,
        payments,
        history,
    };
};

const change = async (db, id, status) => {
    await db.execute(`UPDATE orders SET status = ? WHERE id = ?`, [status, id]);
};

const history = async (db, order, next, userId, note = null) => {
    await db.execute(
        `INSERT INTO order_status_histories
       (order_id, old_status, new_status, changed_by, note)
     VALUES (?, ?, ?, ?, ?)`,
        [order.id, order.status, next, userId, note]
    );
};

const items = async (db, id) => {
    const [rows] = await db.execute(
        `SELECT product_id, quantity FROM orders_items
      WHERE order_id = ? ORDER BY product_id`,
        [id]
    );
    return rows;
};

const restore = async (db, productId, quantity) => {
    const [rows] = await db.execute(
        `SELECT stock_quantity FROM products WHERE id = ? FOR UPDATE`,
        [productId]
    );
    if (!rows[0] || rows[0].stock_quantity > 2147483647 - quantity) {
        const error = new Error("Kho không thể nhận số lượng hoàn");
        error.statusCode = 409;
        throw error;
    }
    await db.execute(
        `UPDATE products
        SET stock_quantity = stock_quantity + ?,
            status = IF(status = 'out_of_stock', 'active', status)
      WHERE id = ?`,
        [quantity, productId]
    );
};

const cancelAttempts = async (db, id) => {
    await db.execute(
        `UPDATE payments SET status = 'failed' WHERE order_id = ? AND status = 'pending'`,
        [id]
    );
};
const latestPayment = async (db, orderId) => {
    const [rows] = await db.execute(
        `SELECT method, status FROM payments WHERE order_id = ? ORDER BY id DESC LIMIT 1`,
        [orderId]
    );
    return rows[0] || null;
};
module.exports = {
    lock,
    list,
    detail,
    change,
    history,
    items,
    restore,
    cancelAttempts,
    latestPayment
};