const pool = require("../config/database");
const list = async (management = false) => {
  const where = management ? "" : "WHERE status = 'ACTIVE'";

  const [rows] = await pool.execute(`
        SELECT id, parent_id, name, slug, status
        FROM categories
        ${where}
        ORDER BY id
    `);

  return rows;
};
const find = async (id, db = pool) => {
  const [rows] = await db.execute("SELECT * FROM categories WHERE id = ?", [
    id,
  ]);
  return rows[0];
};
const insert = async (data, db = pool) => {
  const [result] = await db.execute(
    `INSERT INTO categories (name, slug, status) VALUES (?, ?, ?)`,
    [data.name, data.slug, data.status],
  );
  return result.insertId;
};
const update = async (id, data) => {
  await pool.execute(
    ` UPDATE categories SET name = ?, slug = ?, status = ? WHERE id = ?`,
    [data.name, data.slug, data.status, id],
  );
};
const remove = async (id) => {
  const [result] = await pool.execute("DELETE FROM categories WHERE id = ?", [
    id,
  ]);
  return result.affectedRows;
};
module.exports = {
  list,
  find,
  insert,
  update,
  remove,
};
