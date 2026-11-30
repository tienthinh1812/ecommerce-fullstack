const withTransaction = require("../utils/withTransaction");
const model = require("../models/commerceModel");
const { fail } = require("../utils/catalogHelpers");
const { cents, money } = require("../utils/orderMoney");

const unavailable = (product, quantity) => {
  if (
    !product ||
    product.status !== "active" ||
    product.category_status !== "active"
  )
    return "Sản phẩm không còn bán";
  if (product.stock_quantity < quantity) return "Không đủ tồn kho";
  return null;
};

const view = async (db, userId) => {
  const rows = await model.allItems(db, userId);

  let subtotal = 0n;
  const data = [];
  for (const row of rows) {
    const product = await model.readProduct(db, row.product_id);

    if (!product) fail(409, "Dữ liệu sản phẩm không còn hợp lệ");
    const line = cents(product.price) * BigInt(row.quantity);
    subtotal += line;
    const reason = unavailable(product, row.quantity);
    data.push({
      id: row.id,
      product_id: row.product_id,
      sku: product.sku,
      name: product.name,
      thumbnail: product.thumbnail ?? null,
      quantity: row.quantity,
      stock_quantity: product.stock_quantity,
      unit_price: product.price,
      total_price: money(line),
      available: reason === null,
      reason,
    });
  }

  return {
    items: data,
    subtotal: money(subtotal),
    can_checkout: data.length > 0 && data.every((item) => item.available),
  };
};

const run = (userId, work) =>
  withTransaction(async (db) => {
    await model.lockCart(db, userId);
    return work(db);
  });

const get = (userId) => withTransaction((db) => view(db, userId));

const save = (userId, input, itemId = null) =>
  run(userId, async (db) => {
    const rows = await model.allItems(db, userId);

    const old =
      itemId === null
        ? rows.find((row) => row.product_id === input.product_id)
        : rows.find((row) => row.id === itemId);

    if (itemId !== null && !old)
      fail(409, "Không tìm thấy dòng trong giỏ của bạn");
    if (!old && rows.length >= 100) fail(400, "Giỏ hàng tối đa 100 sản phẩm");

    const productId = old ? old.product_id : input.product_id;
    const product = await model.lockProduct(db, productId);

    const nextQuantity =
      itemId === null ? (old?.quantity || 0) + input.quantity : input.quantity;

    if (nextQuantity > 2147483647) fail(409, "Số lượng vượt giới hạn");
    const reason = unavailable(product, nextQuantity);
    if (reason) fail(409, reason);

    await model.putItem(db, userId, productId, nextQuantity);
    return view(db, userId);
  });

const remove = (userId, itemId = null) =>
  run(userId, async (db) => {
    if (itemId !== null) {
      const rows = await model.allItems(db, userId);
      if (!rows.some((row) => row.id === itemId)) {
        fail(404, "Không tìm thấy dòng trong giỏ của bạn");
      }
    }
    await model.removeItems(db, userId, itemId);
    return view(db, userId);
  });

module.exports = { get, save, remove, unavailable };