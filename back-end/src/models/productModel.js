const pool = require("../config/database");
const publicWhere = `p.status IN ('active', 'out_of_stock')
    AND c.status = 'active'`;
const list = async (management = false) => {
  const where = management ? "" : `WHERE ${publicWhere}`;
  const [rows] = await pool.execute(
    `SELECT p.id, p.categories_id, p.name, c.name AS category_name, p.slug, p.sku,
        p.description, p.price, p.original_price, p.material, p.stock_quantity, p.status,
        (SELECT i.image_url FROM product_images i
         WHERE i.product_id = p.id
         ORDER BY i.is_primary DESC, i.sort_order ASC, i.id ASC LIMIT 1) AS image_url
        FROM products p
        JOIN categories c ON c.id = p.categories_id ${where}
        ORDER BY p.id DESC`,
  );
  return rows;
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
    "SELECT id, stock_quantity FROM products WHERE id = ? FOR UPDATE",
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
const filter = async (filters) => {
  let sql = `
        SELECT
            p.*,
            c.name AS categories_name,
            (
                SELECT i.image_url
                FROM product_images i
                WHERE i.product_id = p.id
                ORDER BY i.is_primary DESC, i.sort_order ASC, i.id ASC
                LIMIT 1
            ) AS image_url
        FROM products p
        JOIN categories c ON c.id = p.categories_id
        WHERE p.status = 'ACTIVE'
        AND c.status = 'ACTIVE'
    `;
  const params = [];
  // Lọc theo danh mục
  if (filters.categories_id !== undefined) {
    sql += ` AND p.categories_id = ?`;
    params.push(filters.categories_id);
  }
  // Lọc theo giá thấp nhất
  if (filters.min_price !== undefined) {
    sql += ` AND p.price >= ?`;
    params.push(filters.min_price);
  }
  // Lọc theo giá cao nhất
  if (filters.max_price !== undefined) {
    sql += ` AND p.price <= ?`;
    params.push(filters.max_price);
  }
  // Tìm kiếm theo tên sản phẩm
  if (filters.keyword) {
    sql += ` AND p.name LIKE ?`;
    params.push(`%${filters.keyword}%`);
  }
  sql += ` ORDER BY p.id DESC`;
  const [rows] = await pool.execute(sql, params);
  return rows;
};
const setStatus = async (id, value, db) => {
  await db.execute("UPDATE products SET status = ? WHERE id = ?", [value, id]);
};

module.exports = {
  list,
  find,
  lock,
  insert,
  update,
  replaceImages,
  setStatus,
  filter
};
