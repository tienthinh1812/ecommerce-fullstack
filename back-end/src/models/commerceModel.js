const lockCart = async (db, userId) => {
  const [rows] = await db.execute(
    "SELECT id FROM carts WHERE user_id = ? ORDER BY id FOR UPDATE",
    [userId],
  );
  return rows[0]?.id ?? null;
};

const readProduct = async (db, id) => {
  const [rows] = await db.execute(
    `SELECT p.id, p.name, p.sku, p.slug, p.description, p.price,
            p.stock_quantity, p.status,
            (SELECT c.status FROM categories c
              WHERE c.id = p.categories_id) AS category_status,
            (SELECT i.image_url FROM product_images i
              WHERE i.product_id = p.id
              ORDER BY i.is_primary DESC, i.sort_order ASC, i.id ASC
              LIMIT 1) AS thumbnail
       FROM products p WHERE p.id = ?`,
    [id],
  );
  return rows[0];
};

const allItems = async (db, userId) => {
  const [rows] = await db.execute(
    `SELECT id, product_id, quantity FROM carts
        WHERE user_id = ? ORDER BY product_id`,
    [userId],
  );
  return rows;
};

const items = async (db, userId) => allItems(db, userId);

const lockProduct = async (db, id) => {
  const [rows] = await db.execute(
    `SELECT p.id, p.name, p.sku, p.slug, p.description, p.price,
            p.stock_quantity, p.status,
            (SELECT c.status FROM categories c
              WHERE c.id = p.categories_id) AS category_status
       FROM products p
      WHERE p.id = ? FOR UPDATE`,
    [id],
  );
  return rows[0];
};

const putItem = async (db, userId, productId, quantity) => {
  await db.execute(
    `INSERT INTO carts (user_id, product_id, quantity)
        VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE quantity = ?`,
    [userId, productId, quantity, quantity],
  );
};
const removeItems = async (db, userId, ids = null) => {
  if (ids === null) {
    await db.execute(`DELETE FROM carts WHERE user_id = ?`, [userId]);
    return;
  }
  const list = Array.isArray(ids) ? ids : [ids];
  if (!list.length) return;
  const marks = list.map(() => "?").join(",");
  await db.execute(
    `DELETE FROM carts WHERE user_id = ? AND id IN (${marks})`,
    [userId, ...list],
  );
};

const touch = async (db, id) => {
  await db.execute(
    "UPDATE carts SET updated_at = CURRENT_TIMESTAMP WHERE id = ?",
    [id],
  );
};

module.exports = {
  lockCart,
  readProduct,
  items,
  lockProduct,
  putItem,
  removeItems,
  touch,
  allItems,
};