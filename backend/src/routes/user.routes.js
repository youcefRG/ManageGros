const express = require("express");
const userController = require("../controllers/user.controller");
const { authMiddleware } = require("../middleware/auth.middleware");
const { roleMiddleware } = require("../middleware/role.middleware");

const router = express.Router();

router.use(authMiddleware);

router.use(roleMiddleware("admin"));
router.get("/", userController.list);
router.post("/", userController.create);
router.put("/:id", userController.update);
router.delete("/:id", userController.remove);

module.exports = { userRoutes: router };

