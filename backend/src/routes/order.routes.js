const express = require("express");
const orderController = require("../controllers/order.controller");
const { authMiddleware } = require("../middleware/auth.middleware");
const { roleMiddleware } = require("../middleware/role.middleware");

const router = express.Router();

router.use(authMiddleware);

router.get("/", orderController.list);
router.post("/", roleMiddleware("admin", "delivery_worker"), orderController.create);
router.get("/:id", orderController.getById);
router.put("/:id", roleMiddleware("admin", "stock_manager", "delivery_worker"), orderController.update);
router.delete("/:id", roleMiddleware("admin"), orderController.remove);

module.exports = { orderRoutes: router };
