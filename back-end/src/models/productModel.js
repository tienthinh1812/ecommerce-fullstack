const pool = require("../config/database");
const publicWhere = `p.status = 'ACTIVE' AND c.status = 'ACTIVE'`;
const list = async (management = false) => {
  const where = management ? "" : `WHERE ${publicWhere}`;
  const [rows] = await pool.execute(
    `SELECT p.id, p.categories_id, p.name, c.name, p.slug, p.sku,
        p.description, p.price, p.original_price, p.material, p.stock_quantity, p.status, i.image_url
        FROM products p
        JOIN categories c ON c.id = p.categories_id
        JOIN product_images i ON p.id = i.product_id ${where} 
        ORDER BY p.id DESC`,
  );
  return [rows];
};

const find = async (id, management = false, db = pool) => {
  const extra = management ? "" : `AND ${publicWhere}`;
  const [rows] = await db.execute(
    `
        SELECT p.*, c.name AS categories_name FROM products p
        JOIN categories c ON p.categories_id = c.id
        WHERE p.id = ? ${extra}`,
    [id],
  );
  if (!rows[0]) return null;
  const [images] = await db.execute(
    `SELECT id, image_url, is_primary, sort_order FROM product_images
    WHERE product_id = ? ORDER BY sort_order, id`,
    [id],
  );
  return { ...rows[0], images };
};

const lock = async (id, db) => {
  const [rows] = await db.execute(
    "SELECT id FROM products WHERE id = ? FOR UPDATE",
    [id],
  );
  return rows[0];
};

const values = (data) => [
  data.categories_id,
  data.name,
  data.slug,
  data.sku,
  data.description,
  data.price,
  data.original_price,
  data.material,
  data.stock_quantity,
  data.status,
];

const insert = async (data, db) => {
  const [result] = await db.execute(
    `INSERT INTO products (categories_id, name, slug, sku, description, price, original_price, material, stock_quantity, status)
    VALUES(?,?,?,?,?,?,?,?,?,?)`,
    values(data),
  );
  return result.insertId;
};

const update = async (id, data, db) => {
  await db.execute(
    `UPDATE products SET categories_id = ?, name = ?, slug = ?, sku = ?, description = ?, price = ?, original_price = ?, material = ?, stock_quantity = ?, status = ?
    WHERE id = ?`,
    [...values(data), id],
  );
};

const replaceImages = async (id, urls, db) => {
  await db.execute("DELETE FROM product_images WHERE product_id = ?", [id]);
  for (const [index, imageURL] of urls.entries()) {
    await db.execute(
      `INSERT INTO product_images (product_id, image_url, is_primary, sort_order)
      VALUES (?,?,?,?)`,
      [id, imageURL, index === 0, index],
    );
  }
};

const setStatus = async (id, value, db) => {
  await db.execute("UPDATE products SET status = ? WHERE id = ?", [value, id]);
};

module.exports = { list, find, lock, insert, update, replaceImages, setStatus };
