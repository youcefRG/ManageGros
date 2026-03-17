const express = require("express");
const supplierInvoiceController = require("../controllers/supplier-invoice.controller");
const { authMiddleware } = require("../middleware/auth.middleware");
const { roleMiddleware } = require("../middleware/role.middleware");

const router = express.Router();

router.use(authMiddleware);

router.get("/", supplierInvoiceController.list);
router.get("/:id", supplierInvoiceController.getById);

// Admin only operations
router.post("/", roleMiddleware("admin"), supplierInvoiceController.create);
router.put("/:id", roleMiddleware("admin"), supplierInvoiceController.update);
router.post("/:id/pay", roleMiddleware("admin"), supplierInvoiceController.pay);
router.delete("/:id", roleMiddleware("admin"), supplierInvoiceController.remove);

module.exports = { supplierInvoiceRoutes: router };
