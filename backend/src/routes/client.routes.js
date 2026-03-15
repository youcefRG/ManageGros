const express = require("express");
const clientController = require("../controllers/client.controller");
const { authMiddleware } = require("../middleware/auth.middleware");
const { roleMiddleware } = require("../middleware/role.middleware");

const router = express.Router();

router.use(authMiddleware);

router.get("/", clientController.list);
router.post("/", roleMiddleware("admin", "delivery_worker"), clientController.create);
router.put("/:id", roleMiddleware("admin", "delivery_worker"), clientController.update);
router.delete("/:id", roleMiddleware("admin", "delivery_worker"), clientController.remove);

module.exports = { clientRoutes: router };
