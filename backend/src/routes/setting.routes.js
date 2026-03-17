const express = require("express");
const settingController = require("../controllers/setting.controller");
const { authMiddleware } = require("../middleware/auth.middleware");
const { roleMiddleware } = require("../middleware/role.middleware");

const router = express.Router();

router.use(authMiddleware);
router.get("/", settingController.getSettings);
router.put("/", roleMiddleware("admin"), settingController.updateSettings);
router.post("/reset", roleMiddleware("admin"), settingController.resetSettings);

module.exports = { settingRoutes: router };
