const express = require("express");
const { register, login, me } = require("../controllers/auth.controller");
const { authMiddleware } = require("../middleware/auth.middleware");
const { optionalAuthMiddleware } = require("../middleware/optional-auth.middleware");

const router = express.Router();

router.post("/register", optionalAuthMiddleware, register);
router.post("/login", login);
router.get("/me", authMiddleware, me);

module.exports = { authRoutes: router };
