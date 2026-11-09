const withTransaction = require("../utils/withTransaction");
const model = require("../models/commerceModel");
const { fail } = require("../utils/catalogHelpers");
const { cents, money } = require("../utils/orderMoney");

const unavailable = (product, quantity) => {
    if (!product || product.status !== "active" ||
        product.category_status !== "active") return "Sản phẩm không còn bán";
    if (product.stock_quantity < quantity) return "Không đủ tồn kho";
    return null;
};

const view = async (db, cartId, userId = null) => {
    const rows = !userId ? await model.items(db, cartId) : await model.userCart(db, userId);
    
    let subtotal = 0n;
    const data = [];
    for (const row of rows) {
        const product = await model.lockProduct(db, row.product_id);

        if (!product) fail(409, "Dữ liệu sản phần không còn hợp lệ");
        const line = cents(product.price) * BigInt(row.quantity);
        subtotal += line;
        const reason = unavailable(product, row.quantity);
        data.push({
            id: row.id,
            product_id: row.product_id,
            sku: product.sku,
            name: product.name,
            quantity: row.quantity,
            stock_quantity: product.stock_quantity,
            unit_price: product.price,
            total_price: money(line),
            available: reason === null,
            reason
        });
    }

    return {
        items: data,
        subtotal: money(subtotal),
        can_checkout: data.length > 0 && data.every(item => item.available)
    };
}

const run = (userId, input, work) => withTransaction(
    async (db) => {
        const cartId = await model.lockCart(db, userId, input);     
        return work(db, cartId, userId)
    }
)

const get = (userId) => run(userId, {product_id: 1, quantity: 1}, view);

const save = (userId, input, itemId = null) => run(userId, input, async (db, cartId, userId) => {
    
    const rows = await model.userCart(db, userId);
    
    const old = itemId === null
        ? rows.find(row => row.product_id === input.product_id)
        : rows.find(row => row.id === itemId);
    console.log(old);
    
    if (itemId !== null && !old) fail(409, "Không tìm thấy dòng trong giỏ của bạn");
    if (!old && rows.length >= 100) fail(400, "Giỏ hàng tối đa 100 sản phẩm");
    const productId = old ? old.product_id : input.product_id;
    const ids = [...new Set([...rows.map(row => row.product_id), productId])];
    const locked = new Map();
    for (const id of ids.sort((a, b) => a - b)) {
        locked.set(id, await model.lockProduct(db, id));
    }
    const nextQuantity = itemId === null
        ? (old?.quantity || 0) + input.quantity : input.quantity;
    if (nextQuantity > 2147483647) fail(409, "Số lượng vượt giới hạn");
    const reason = unavailable(locked.get(productId), nextQuantity);
    if (reason) fail(409, reason);

    await model.putItem(db, userId, productId, nextQuantity);
    await model.touch(db, userId);
    return view(db, cartId, userId);
})

const remove = (userId, itemId = null) => run(userId, async (db, cartId) => {
    const rows = await model.items(db, cartId);
    if (itemId !== null && !rows.some((row) => row.id === itemId)) {
        fail(404, " Không tìm thấy dòng trong giỏi của bạn");
    }

    await model.removeItems(db, userId, itemId === null ? rows.map((row) => row.id) : [itemId]);
    await model.touch(db, cartId);

    return view(db, cartId, userId)
})

module.exports = {get, save, remove, unavailable}