const express = require("express");
const deliveryController = require("../controllers/delivery.controller");
const { authMiddleware } = require("../middleware/auth.middleware");

const router = express.Router();

router.use(authMiddleware);

router.get("/", deliveryController.list);
router.get("/:id", deliveryController.getById);
router.post("/assign", deliveryController.assign);
router.post("/start/:delivery_id", deliveryController.start);
router.post("/events", deliveryController.events);
router.post("/complete/:delivery_id", deliveryController.complete);
router.post("/proofs", deliveryController.proof);

module.exports = { deliveryRoutes: router };
