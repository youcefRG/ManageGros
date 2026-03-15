const ok = (res, data, message = "") => {
  return res.json({ success: true, data, message });
};

const fail = (res, statusCode, message, data = null) => {
  return res.status(statusCode).json({ success: false, data, message });
};

module.exports = { ok, fail };
