const pool = require("../config/database");
const list = async () => {
    const [rows] = await pool.execute(`SELECT id, name, slug FROM categories ORDER BY id`);
    return rows;
};
const find = async (id, db = pool) => {
    const [rows] = await db.execute("SELECT * FROM categories WHERE id = ?", [id]);
    return rows[0];
};
const insert = async (data, db = pool) => {
    const [result] = await db.execute(`INSERT INTO categories (name, slug) VALUES (?, ?)`, [data.name, data.slug]);
    return result.insertId;
};
const update = async (id, data) => {
    await pool.execute(` UPDATE categories SET name = ?, slug = ? WHERE id = ?`, [data.name, data.slug]);
};
const remove = async (id) => {
    const [result] = await pool.execute("DELETE FROM categories WHERE id = ?", [id]);
    return result.affectedRows;
};
module.exports = {
    list,
    find,
    insert,
    update,
    remove
};
