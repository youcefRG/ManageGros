const { asyncHandler } = require("../utils/async-handler");
const { ok } = require("../utils/response");
const settingService = require("../services/setting.service");

const getSettings = asyncHandler(async (_req, res) => {
  const settings = await settingService.getSettings();
  return ok(res, { settings }, "Settings fetched successfully");
});

const updateSettings = asyncHandler(async (req, res) => {
  const settings = await settingService.updateSettings(req.body);
  return ok(res, { settings }, "Settings updated successfully");
});

const resetSettings = asyncHandler(async (_req, res) => {
  const settings = await settingService.resetSettings();
  return ok(res, { settings }, "Settings reset successfully");
});

module.exports = { getSettings, updateSettings, resetSettings };
