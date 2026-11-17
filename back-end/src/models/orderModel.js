const pool = require("../config/database");
const { add } = require("../controllers/addressController");

const insert = async (db, userId, body, totals, paymentId, code) => {
    
    const [result] = await db.execute(`
        INSERT INTO orders (order_code, user_id, address_id, subtotal, shipping_fee,
        discount_amount, total_amount, status, payment_method_id, shipping_method_id) VALUES (?,?,?,?,?,0,?,'pending',?,?)`,
        [code, userId, body.address_id, totals.subtotal, totals.shipping_fee,
            totals.total_amount, paymentId, body.shipping_method_id]
    )
    return result.insertId;
}

const addItem = async (db, orderId, product, quantity, lineTotal) => {
    console.log({
        orderId: orderId,product: product, quantity: quantity, lineTotal:lineTotal
    });
    
    await db.execute(`INSERT INTO orders_items
        (order_id, product_id, unit_price, quantity, subtotal)
        VALUE (?,?,?,?,?)`,
        [orderId, product.id, product.price, quantity, lineTotal]
    );

    const [result] = await db.execute(`UPDATE products
        SET stock_quantity = stock_quantity - ?
        WHERE id = ? AND stock_quantity >= ?
        `, [quantity, product.id, quantity]);
    console.log(result);
    
    
    if (result.affectedRows !== 1) throw new Error("Trừ kho không thành công");
}

const beginHistory = async (db, orderId, userId) => {
    await db.execute(`INSERT INTO order_status_histories
    (order_id, old_status, new_status, changed_by, note)
    VALUES (?, NULL, 'PENDING_CONFIRMATION', ?, 'Customer tạo đơn COD')`,
        [orderId, userId]);
}

const list = async (userId, page, limit) => {
    const [rows] = await pool.execute(`SELECT id, order_code, subtotal,
        shipping_fee, discount_amount, total_amount, status, created_at
        FROM orders WHERE user_id = ?
        ORDER BY id DESC LIMIT ? OFFSET ?`,
        [userId, String(limit + 1), String((page - 1) * limit)]
    );

    return {
        item: rows.slice(0, limit),
        pagination: {
            page, limit, has_next: rows.length > limit
        }
    };
}

const detail = async (db, userId, id) => {
    const [rows] = await db.execute(`SELECT o.id, o.order_code, a.recipient_name, a.phone,
        a.province, a.district, a.ward, a.street_address, o.shipping_method_id, o.payment_method_id, subtotal, shipping_fee,
        discount_amount, total_amount, status, status, created_at
        FROM orders o 
        JOIN addresses a ON o.address_id = a.id
        WHERE o.id = ? AND o.user_id = ?`, [id, userId]);
    
    if (!rows[0]) return null;
    const [items] = await db.execute(`SELECT id, product_id, unit_price, quantity, subtotal FROM orders_items
        WHERE order_id = ? ORDER BY id`, [id]);
    
    const [history] = await db.execute(`
        SELECT old_status, new_status, note, created_at 
        FROM order_status_histories
        WHERE order_id = ? ORDER BY id`, [id]);
    return { ...rows[0], items, history };
}

module.exports = {insert, addItem, beginHistory, list, detail}