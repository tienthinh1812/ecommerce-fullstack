const categories = require("../models/categoryModel");
const products = require("../models/productModel");
const withTransaction = require("../utils/withTransaction");
const { fail } = require("../utils/catalogHelpers");

const save = async (data, id = null, expectedStock = null) => {
  return withTransaction(async (db) => {
    if (id !== null) {
      const current = await products.lock(id, db);
      if (!current) fail(404, "Không tìm thấy sản phẩm");
      if (expectedStock !== null && Number(current.stock_quantity) !== expectedStock) {
        fail(409, "Tồn kho đã đổi. Đọc lại sản phẩm trước khi lưu");
      }
    }
    if (!(await categories.find(data.categories_id, db))) {
      fail(400, "Danh mục không tồn tại");
    }
    const productId = id ?? (await products.insert(data, db));
    if (id !== null) await products.update(id, data, db);
    await products.replaceImages(productId, data.images, db);
    return products.find(productId, true, db);
  });
};

const changeStatus = async (id, value) => {
  return withTransaction(async (db) => {
    if (!(await products.lock(id, db))) fail(404, "Không tìm thấy sản phẩm");
    await products.setStatus(id, value, db);
    return products.find(id, true, db);
  });
};

module.exports = { save, changeStatus };
