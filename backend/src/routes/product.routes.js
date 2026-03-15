const express = require("express");
const productController = require("../controllers/product.controller");
const { authMiddleware } = require("../middleware/auth.middleware");
const { roleMiddleware } = require("../middleware/role.middleware");

const router = express.Router();

router.use(authMiddleware);

router.get("/", productController.list);
router.get("/:id", productController.getById);
router.post("/", roleMiddleware("admin", "stock_manager"), productController.create);
router.put("/:id", roleMiddleware("admin", "stock_manager"), productController.update);
router.delete("/:id", roleMiddleware("admin", "stock_manager"), productController.remove);

module.exports = { productRoutes: router };
