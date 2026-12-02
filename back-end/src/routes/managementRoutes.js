const router = require("express").Router();
const productController = require("../controllers/productController");
const categories = require("../controllers/categoryController")
const authorize = require("../middlewares/authorize");
const requireAuth = require("../middlewares/requireAuth");
const { asyncRoute } = require("../utils/catalogHelpers");

router.use(requireAuth, authorize("MANAGER", "ADMIN"));
router.get("/products", asyncRoute(productController.listManagement));
router.get("/categories", asyncRoute(categories.listManagement));
router.get("/products/:id", asyncRoute(productController.detailManagement));

module.exports = router;
