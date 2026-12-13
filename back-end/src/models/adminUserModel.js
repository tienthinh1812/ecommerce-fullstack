const columns = `u.id, u.full_name, u.email, u.phone,
  u.status, u.created_at, r.name AS role`;

const escapeLike = (value) => value.replace(/[!%_]/g, (char) => `!${char}`);

const list = async (db, filters) => {
    const { page, limit, q, role, status } = filters;
    const conditions = [];
    const values = [];
    if (q) {
        const pattern = `%${escapeLike(q)}%`;
        conditions.push(`(u.full_name LIKE ? ESCAPE '!' OR
      u.email LIKE ? ESCAPE '!' OR COALESCE(u.phone, '') LIKE ? ESCAPE '!')`);
        values.push(pattern, pattern, pattern);
    }
    if (role) { conditions.push("(r.name = ?)"); values.push(role); }
    if (status) { conditions.push("(u.status = ?)"); values.push(status); }
    const where = conditions.length ? ` WHERE ${conditions.join(" AND ")} ` : " ";
    const [rows] = await db.execute(`SELECT ${columns}
    FROM users u JOIN roles r ON r.id = u.role_id
    ${where} ORDER BY u.id DESC LIMIT ? OFFSET ?`,
        [...values, String(limit + 1), String((page - 1) * limit)]);
    return {
        items: rows.slice(0, limit),
        pagination: { page, limit, has_next: rows.length > limit }
    };
};

const find = async (db, id, locked = false) => {
    const [rows] = await db.execute(`SELECT ${columns}
    FROM users u JOIN roles r ON r.id = u.role_id
    WHERE u.id = ? ${locked ? "FOR UPDATE" : ""}`, [id]);
    return rows[0];
};

const lockAdminRole = async (db) => {
    const [rows] = await db.execute(
        "SELECT id FROM roles WHERE name = 'ADMIN' FOR UPDATE");
    return rows[0];
};

const roleByName = async (db, name) => {
    const [rows] = await db.execute("SELECT id FROM roles WHERE name = ?", [name]);
    return rows[0];
};

const activeAdminCount = async (db) => {
    const [rows] = await db.execute(`SELECT COUNT(*) AS total
    FROM users u JOIN roles r ON r.id = u.role_id
    WHERE r.name = 'ADMIN' AND u.status = 'ACTIVE'`);
    return Number(rows[0].total);
};

const change = async (db, id, field, value) => {
    const column = field === "role" ? "role_id" : "status";
    await db.execute(`UPDATE users SET ${column} = ?,
    updated_at = CURRENT_TIMESTAMP WHERE id = ?`, [value, id]);
};

const insertManager = async (db, roleId, body, hash) => {
    const [result] = await db.execute(`INSERT INTO users
    (role_id, full_name, email, phone, password_hash, status)
    VALUES (?, ?, ?, ?, ?, 'ACTIVE')`,
        [roleId, body.full_name, body.email, body.phone, hash]);
    return result.insertId;
};

module.exports = {
    list,
    find,
    lockAdminRole,
    roleByName,
    activeAdminCount,
    change,
    insertManager
};
