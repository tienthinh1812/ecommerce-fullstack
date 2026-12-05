const router = require("express").Router();
const requireAuth = require("../middlewares/requireAuth");
const authorize = require("../middlewares/authorize");
const { asyncRoute } = require("../utils/catalogHelpers");
const productImage = require("../middlewares/productImage");
const controller = require("../controllers/imageController");
const { route } = require("./managementRoutes");

router.post("/uploads", requireAuth, authorize("MANAGER", "ADMIN"), productImage, asyncRoute(controller.upload));

module.exports = router;