const express = require("express");
const invoiceController = require("../controllers/invoice.controller");
const { authMiddleware } = require("../middleware/auth.middleware");
const { roleMiddleware } = require("../middleware/role.middleware");

const router = express.Router();

router.use(authMiddleware);

router.get("/", invoiceController.list);
router.post("/", roleMiddleware("admin", "stock_manager"), invoiceController.create);
router.get("/:id", invoiceController.getById);

module.exports = { invoiceRoutes: router };
