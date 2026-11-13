const pool = require("../config/database");

const address = async (userId) => {
    const [rows] = await pool.execute(`
        SELECT id, recipient_name, phone, province, district, ward, street_address, is_default
        FROM addresses WHERE user_id = ?
        `, [userId])
    return rows
}

const insert = async (body, userId) => {
    await pool.execute(`
        INSERT INTO addresses (user_id, recipient_name, phone, province, district, ward, street_address, is_default)
        VALUES (?,?,?,?,?,?,?,?)
        `, [userId, body.recipient_name, body.phone, body.province, body.district, body.ward, body.street_address, body.is_default])
    
    return address(userId);
}

const update = async (body, userId, id) => {
    await pool.execute(`
        UPDATE addresses SET recipient_name = ?, phone = ?, province = ?, district = ?, 
        ward = ?, street_address = ?, is_default = ?
        WHERE id = ?
        `, [body.recipient_name, body.phone, body.province, body.district, body.ward, body.street_address, body.is_default, id])
    return address(userId);
}

const changeDefault = async (value, id) => {
    await pool.execute(`
        UPDATE addresses SET is_default = ? WHERE id = ?
        `, [value, id])
}


module.exports = {address, insert, update, changeDefault}