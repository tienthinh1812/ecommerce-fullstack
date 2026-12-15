const router = require("express").Router();
const productController = require("../controllers/productController");
const reviewController = require("../controllers/reviewController");
const { asyncRoute } = require("../utils/catalogHelpers");
const requireAuth = require("../middlewares/requireAuth");
const authorize = require("../middlewares/authorize")

router.get("/", asyncRoute(productController.listPublic));
router.get("/", asyncRoute(productController.filterProducts));
router.get("/:id", asyncRoute(productController.detail));
router.get("/:productId/reviews", asyncRoute(reviewController.list));
router.use(requireAuth, authorize("MANAGER", "ADMIN"));
router.post("/", asyncRoute(productController.create));
router.put("/:id", asyncRoute(productController.update));
router.patch("/:id/status", asyncRoute(productController.changeStatus));
router.delete("/:id", asyncRoute(productController.remove));

module.exports = router;
