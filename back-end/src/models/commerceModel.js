const lockCart = async (db, userId, input) => {
    await db.execute(`INSERT INTO carts (user_id, product_id, quantity) VALUES (?,?,?)
        ON DUPLICATE KEY UPDATE id = LAST_INSERT_ID(id)`, [userId, input.product_id, input.quantity]);
    const [rows] = await db.execute(
        "SELECT id FROM carts WHERE user_id = ? FOR UPDATE", [userId]
    );
    return rows;
}

const userCart = async (db, userId) => {
    const [rows] = await db.execute(
        `SELECT id, product_id, quantity FROM carts
        WHERE user_id = ? ORDER BY product_id`, [userId]
    );
    
    return rows;
}

const items = async (db, cartId) => {
    const [rows] = await db.execute(
        `SELECT id, product_id, quantity FROM carts
        WHERE id = ? ORDER BY product_id`, [cartId]
    );
    return rows;
}

const lockProduct = async (db, id) => {
    const [rows] = await db.execute(
        `SELECT p.id, p.name, p.sku, p.slug, p.description, p.price, p.stock_quantity, p.status, c.status AS category_status
        FROM products p JOIN categories c ON c.id = p.categories_id
        WHERE p.id = ? FOR UPDATE`, [id]
    );
    return rows[0];
}

const putItem = async (db, userId, productId, quantity) => {
    await db.execute(
        `INSERT INTO carts (user_id, product_id, quantity)
        VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE quantity = ?`,
        [userId, productId, quantity, quantity]
    )
}

const removeItems = async (db, userId, id) => {
    await db.execute("DELETE FROM carts WHERE use_id = ? AND id = ?", [userId, id]);
}

const touch = async (db, id) => {
    await db.execute("UPDATE carts SET updated_at = CURRENT_TIMESTAMP WHERE id = ?",
        [id]
    )
}

module.exports = { lockCart, items, lockProduct, putItem, removeItems, touch, userCart}