const pool = require("../config/database");

const insert = async (db, userId, body, totals, code, status) => {
    const [result] = await db.execute(
        `INSERT INTO orders
       (order_code, user_id, address_id, subtotal, shipping_fee,
        discount_amount, total_amount, status, shipping_method_id, payment_method_id)
     VALUES (?, ?, ?, ?, ?, 0, ?, ?, ?, ?)`,
        [code, userId, body.address_id, totals.subtotal,
            totals.shipping_fee, totals.total_amount, status, body.shipping_method_id, body.payment_method_id]
    );
    return result.insertId;
};

const addItem = async (db, orderId, product, quantity, lineTotal) => {
    await db.execute(
        `INSERT INTO orders_items
       (order_id, product_id, unit_price, quantity, subtotal)
     VALUES (?, ?, ?, ?, ?)`,
        [orderId, product.id, product.price, quantity, lineTotal],
    );
    const [result] = await db.execute(
        `UPDATE products
        SET status = IF(stock_quantity - ? = 0, 'out_of_stock', status),
            stock_quantity = stock_quantity - ?
      WHERE id = ? AND stock_quantity >= ?`,
        [quantity, quantity, product.id, quantity],
    );

    if (result.affectedRows !== 1) {
        const error = new Error("Trừ kho không thành công");
        error.statusCode = 409;
        throw error;
    }
};

const beginHistory = async (db, orderId, userId, status) => {
    await db.execute(
        `INSERT INTO order_status_histories
       (order_id, old_status, new_status, changed_by, note)
     VALUES (?, NULL, ?, ?, 'Customer tạo đơn')`,
        [orderId, status, userId]
    );
};

// Trạng thái thanh toán lấy từ lần thanh toán mới nhất của đơn.
const latestPayment = "(SELECT p.status FROM payments p WHERE p.order_id = o.id ORDER BY p.id DESC LIMIT 1)";

const list = async (userId, page, limit) => {
    const [rows] = await pool.execute(`SELECT o.id, o.order_code, o.subtotal,
            o.shipping_fee, o.discount_amount, o.total_amount,
            o.status AS order_status, ${latestPayment} AS payment_status, o.created_at
            FROM orders o WHERE o.user_id = ?
            ORDER BY o.id DESC LIMIT ? OFFSET ?`,
        [userId, String(limit + 1), String((page - 1) * limit)]
    );

    return {
        items: rows.slice(0, limit),
        pagination: {
            page, limit, has_next: rows.length > limit
        }
    };
};

const detail = async (db, userId, id) => {
    const [rows] = await db.execute(`SELECT o.id, o.order_code, a.recipient_name, a.phone,
        a.province, a.district, a.ward, a.street_address, o.shipping_method_id, o.payment_method_id,
        o.subtotal, o.shipping_fee, o.discount_amount, o.total_amount,
        o.status AS order_status, ${latestPayment} AS payment_status, o.created_at
        FROM orders o
        JOIN addresses a ON o.address_id = a.id
        WHERE o.id = ? AND o.user_id = ?`, [id, userId]);

    if (!rows[0]) return null;
    const [items] = await db.execute(`SELECT oi.id, oi.product_id, p.name AS product_name,
        oi.unit_price, oi.quantity, oi.subtotal
        FROM orders_items oi JOIN products p ON p.id = oi.product_id
        WHERE oi.order_id = ? ORDER BY oi.id`, [id]);

    const [history] = await db.execute(`
        SELECT old_status, new_status, note, created_at
        FROM order_status_histories
        WHERE order_id = ? ORDER BY id`, [id]);
    return { ...rows[0], items, history };
};

module.exports = { insert, addItem, beginHistory, list, detail }