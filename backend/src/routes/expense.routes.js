const express = require("express");
const expenseController = require("../controllers/expense.controller");
const { authMiddleware } = require("../middleware/auth.middleware");
const { roleMiddleware } = require("../middleware/role.middleware");

const router = express.Router();

router.use(authMiddleware);
router.use(roleMiddleware("admin", "stock_manager"));

router.post("/", expenseController.create);
router.get("/", expenseController.list);

module.exports = { expenseRoutes: router };
