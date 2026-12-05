const product = require("../models/productModel");
const { parseId, fail } = require("../utils/catalogHelpers");
const service = require("../services/productService");
const { statusBody, productBody } = require("../utils/catalogValidation");
const productSearch = require("../services/productSearchService");
const { parseProductQuery } = require("../utils/productQuery");

const listPublic = async (req, res) => {
  const query = parseProductQuery(req.query);
  const result = await productSearch.search(query);
  res.json({ success: true, ...result });
};

const listManagement = async (req, res) => {
  res.json({ success: true, data: await product.list(true) });
};

const detail = async (req, res) => {
  const item = await product.find(parseId(req.params.id));
  if (!item) fail(404, "Không tìm thấy sản phẩm");
  res.json({ success: true, data: item });
};

const detailManagement = async (req, res) => {
  const item = await product.find(parseId(req.params.id), true);
  if (!item) fail(404, "Không tìm thấy sản phẩm");
  res.json({ success: true, data: item });
};

const create = async (req, res) => {
  const data = await service.save(productBody(req.body));
  res.status(201).json({ success: true, data });
};

const update = async (req, res) => {
  const id = parseId(req.params.id);
  const item = await product.find(id, true);
  if (!item) fail(404, "Không tìm thấy sản phẩm");
  const body = { ...req.body };
  const expected = body.expected_stock_quantity;
  delete body.expected_stock_quantity;
  if (expected !== undefined && (!Number.isInteger(expected) ||
    expected < 0 || expected > 2147483647)) {
    fail(400, "Tồn kho đối chiếu không hợp lệ");
  }
  const data = await service.save(productBody(body), id, expected ?? null);
  res.json({ success: true, data });
};

const changeStatus = async (req, res) => {
  const id = parseId(req.params.id);
  const item = await product.find(id, true);
  if (!item) fail(404, "Không tìm thấy sản phẩm");
  const data = await service.changeStatus(id, statusBody(req.body));
  res.json({ success: true, data });
};

const remove = async (req, res) => {
  await service.changeStatus(parseId(req.params.id), "inactive");
  res.json({ success: true, message: "Đã ngừng kinh doanh sản phẩm" });
};
const filterProducts = async (req, res) => {
  const { categories_id, min_price, max_price, keyword } = req.query;
  // Kiểm tra ID danh mục
  const categoryId = categories_id !== undefined
    ? parseId(categories_id)
    : undefined;
  // Kiểm tra định dạng giá
  const priceRegex = /^(0|[1-9]\d{0,12})(\.\d{1,2})?$/;

  if (min_price !== undefined && !priceRegex.test(min_price)) {
    fail(400, "min_price không hợp lệ");
  }

  if (max_price !== undefined && !priceRegex.test(max_price)) {
    fail(400, "max_price không hợp lệ");
  }
  // Kiểm tra giá tối thiểu và tối đa
  if (
    min_price !== undefined &&
    max_price !== undefined &&
    BigInt(min_price.replace(".", "").padEnd(
      min_price.includes(".") ? min_price.indexOf(".") + 3 : min_price.length + 2,
      "0"
    )) >
    BigInt(max_price.replace(".", "").padEnd(
      max_price.includes(".") ? max_price.indexOf(".") + 3 : max_price.length + 2,
      "0"
    ))
  ) {
    fail(400, "min_price không được lớn hơn max_price");
  }
  const data = await product.filter({
    categories_id: categoryId,
    min_price,
    max_price,
    keyword
  });

  res.json({
    success: true,
    total: data.length,
    data
  });
};
module.exports = {
  listPublic,
  detail,
  detailManagement,
  listManagement,
  create,
  update,
  changeStatus,
  remove,
  filterProducts
};
