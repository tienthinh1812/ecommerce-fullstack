const pool = require("../config/database");
const publicWhere = `p.status = 'ACTIVE' AND c.status = 'ACTIVE'`;
const list = async (management = false) => {
  const where = management ? "" : `WHERE ${publicWhere}`;
  const [rows] = await pool.execute(
    `SELECT p.id, p.categories_id, p.name, c.name, p.slug,
        p.description, p.price, p.original_price, p.material, p.stock_quantity, p.status, i.image_url
        FROM product p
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
        SELECT p.*, c.name AS categories_name FROM product p
        JOIN categories c ON p.categories_id = c.id
        WHERE p.id = ? ${extra}`,
    [id],
  );
};

module.exports = { list };
