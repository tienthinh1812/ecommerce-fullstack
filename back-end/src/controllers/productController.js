const product = require("../models/productModel");

const listPublic = async (req, res) => {
  res.json({ success: true, data: await product.list() });
};

const listManagement = async (req, res) => {
  res.json({ success: true, data: await product.list(true) });
};

module.exports = { listPublic };
