const router = require("express").Router();
const productController = require("../controllers/productController");
const authorize = require("../middlewares/authorize");
const requireAuth = require("../middlewares/requireAuth");
const { asyncRoute } = require("../utils/catalogHelpers");

router.use(requireAuth, authorize("MANAGER", "ADMIN"));
router.get("/products", asyncRoute(productController));

module.exports = router;
