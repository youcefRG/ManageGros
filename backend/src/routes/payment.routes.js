const express = require("express");
const paymentController = require("../controllers/payment.controller");
const { authMiddleware } = require("../middleware/auth.middleware");
const { roleMiddleware } = require("../middleware/role.middleware");

const router = express.Router();

router.use(authMiddleware);
router.use(roleMiddleware("admin", "stock_manager"));

router.post("/", paymentController.create);
router.get("/", paymentController.list);
router.get("/:id", paymentController.getById);

module.exports = { paymentRoutes: router };
