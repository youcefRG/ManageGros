const express = require("express");
const supplierController = require("../controllers/supplier.controller");
const { authMiddleware } = require("../middleware/auth.middleware");
const { roleMiddleware } = require("../middleware/role.middleware");

const router = express.Router();

router.use(authMiddleware);

router.get("/", supplierController.list);
router.get("/:id", supplierController.getById);

// Seul l'admin peut gérer les fournisseurs sur le dashboard
router.post("/", roleMiddleware("admin"), supplierController.create);
router.put("/:id", roleMiddleware("admin"), supplierController.update);
router.delete("/:id", roleMiddleware("admin"), supplierController.remove);

module.exports = { supplierRoutes: router };
