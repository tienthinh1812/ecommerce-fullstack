const router = require("express").Router();
const productController = require("../controllers/productController");
const { asyncRoute } = require("../utils/catalogHelpers");

router.get("/", asyncRoute(productController.listPublic));

module.exports = router;
