const product = require("../models/productModel");
const { parseId, fail } = require("../utils/catalogHelpers");
const service = require("../services/productService");
const { statusBody, productBody } = require("../utils/catalogValidation");

const listPublic = async (req, res) => {
  res.json({ success: true, data: await product.list() });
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
  const item = await product.find(parseId(id));
  if (!item) fail(404, "Không tìm thấy sản phẩm");
  const data = await service.save(productBody(req.body), id);
  res.json({ success: true, data });
};

const changeStatus = async (req, res) => {
  const id = parseId(req.params.id);
  const item = await product.find(parseId(id));
  if (!item) fail(404, "Không tìm thấy sản phẩm");
  const data = await service.changeStatus(id, statusBody(req.body));
  res.json({ success: true, data });
};

const remove = async (req, res) => {
  await service.changeStatus(parseId(req.params.id), "DISCONTINUED");
  res.json({ success: true, message: "Đã ngừng kinh doanh sản phẩm" });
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
};
