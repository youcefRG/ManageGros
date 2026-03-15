const express = require("express");
const reportController = require("../controllers/report.controller");
const { authMiddleware } = require("../middleware/auth.middleware");
const { roleMiddleware } = require("../middleware/role.middleware");

const router = express.Router();

router.use(authMiddleware);
router.use(roleMiddleware("admin", "stock_manager"));

router.get("/sales", reportController.sales);
router.get("/products", reportController.products);
router.get("/clients", reportController.clients);
router.get("/profit", reportController.profit);
router.get("/expenses", reportController.expenses);
router.get("/delivery-performance", reportController.deliveryPerformance);
router.get("/trend", reportController.trend);

module.exports = { reportRoutes: router };
