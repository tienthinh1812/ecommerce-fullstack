const pool = require("../config/database");
const { SORTS } = require("../utils/productQuery");
const escapeLike = (value) => value.replace(/[!%_]/g, (char) => `!${char}`);
const buildWhere = (query) => {
    const conditions = [
        "p.status IN ('active', 'out_of_stock')",
        "c.status = 'active'"
    ];
    const params = [];
    if (query.search) {
        const pattern = `%${escapeLike(query.search)}%`;
        conditions.push("(p.name LIKE ? ESCAPE '!' OR p.sku LIKE ? ESCAPE '!')");
        params.push(pattern, pattern);
    }
    if (query.category !== undefined) {
        conditions.push("p.categories_id = ?");
        params.push(query.category);
    }
    if (query.minPrice !== undefined) {
        conditions.push("p.price >= ?");
        params.push(query.minPrice);
    }
    if (query.maxPrice !== undefined) {
        conditions.push("p.price <= ?");
        params.push(query.maxPrice);
    }
    if (query.inStock !== undefined) {
        conditions.push(query.inStock ? "p.stock_quantity > 0" : "p.stock_quantity = 0");
    }
    if (query.onSale !== undefined) {
        conditions.push(query.onSale
            ? "(p.original_price IS NOT NULL AND p.price < p.original_price)"
            : "(p.original_price IS NULL OR p.price >= p.original_price)");
    }
    return { where: conditions.join(" AND "), params };
};
const search = async (db, query) => {
    const { where, params } = buildWhere(query);
    const from = `FROM products p
    JOIN categories c ON c.id = p.categories_id`;
    const orderBy = SORTS[query.sort];


    const [counts] = await db.execute(
        `SELECT COUNT(*) AS total ${from} WHERE ${where}`, params
    );
    const [rows] = await db.execute(
        `SELECT p.id, p.categories_id, c.name AS category_name,
      p.sku, p.name, p.slug, p.material,
      p.original_price, p.price, p.stock_quantity, p.status,
      (SELECT pi.image_url FROM product_images pi
        WHERE pi.product_id = p.id
        ORDER BY pi.is_primary DESC, pi.sort_order ASC, pi.id ASC
        LIMIT 1) AS thumbnail
    ${from} WHERE ${where}
    ORDER BY ${orderBy} LIMIT ? OFFSET ?`,
        [...params, String(query.limit), String(query.offset)]
    );

    return { rows, total: Number(counts[0].total) };
};

module.exports = {
    search,
    buildWhere
};