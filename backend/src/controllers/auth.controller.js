const { z } = require("zod");
const { asyncHandler } = require("../utils/async-handler");
const { ok } = require("../utils/response");
const { registerUser, loginUser } = require("../services/auth.service");

const registerSchema = z.object({
  name: z.string().min(2),
  phone: z.string().min(6),
  password: z.string().min(6),
  role: z.enum(["admin", "stock_manager", "delivery_worker"])
});

const loginSchema = z.object({
  phone: z.string().min(6),
  password: z.string().min(6)
});

const register = asyncHandler(async (req, res) => {
  const input = registerSchema.parse(req.body);
  const user = await registerUser({ currentUser: req.user ?? null, input });
  return ok(res, { user }, "User registered");
});

const login = asyncHandler(async (req, res) => {
  const input = loginSchema.parse(req.body);
  const result = await loginUser(input);
  return ok(res, result, "Login successful");
});

const me = asyncHandler(async (req, res) => {
  return ok(res, { user: req.user }, "");
});

module.exports = { register, login, me };
