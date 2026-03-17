const express = require("express");
const helmet = require("helmet");
const cors = require("cors");
const compression = require("compression");
const rateLimit = require("express-rate-limit");
const swaggerUi = require("swagger-ui-express");
const { swaggerSpec, swaggerUiOptions } = require("./config/swagger");
const { logger } = require("./utils/logger");
const { errorMiddleware } = require("./middleware/error.middleware");

const { authRoutes } = require("./routes/auth.routes");
const { productRoutes } = require("./routes/product.routes");
const { clientRoutes } = require("./routes/client.routes");
const { orderRoutes } = require("./routes/order.routes");
const { invoiceRoutes } = require("./routes/invoice.routes");
const { reportRoutes } = require("./routes/report.routes");
const { deliveryRoutes } = require("./routes/delivery.routes");
const { paymentRoutes } = require("./routes/payment.routes");
const { expenseRoutes } = require("./routes/expense.routes");
const { userRoutes } = require("./routes/user.routes");
const { settingRoutes } = require("./routes/setting.routes");
const { supplierRoutes } = require("./routes/supplier.routes");
const { supplierInvoiceRoutes } = require("./routes/supplier-invoice.routes");
const { env } = require("./config/env");

const createApp = () => {
  const app = express();

  app.set("trust proxy", 1);

  app.use(helmet());
  app.use(
    cors({
      origin: env.CORS_ORIGIN === "*" ? true : env.CORS_ORIGIN.split(",").map((s) => s.trim()),
      credentials: true
    })
  );
  app.use(compression());
  app.use(express.json({ limit: "2mb" }));
  app.use(
    rateLimit({
      windowMs: 60 * 1000,
      limit: 300,
      standardHeaders: true,
      legacyHeaders: false
    })
  );

  app.use((req, res, next) => {
    const start = Date.now();
    res.on("finish", () => {
      const ms = Date.now() - start;
      logger.info("HTTP", { method: req.method, path: req.originalUrl, status: res.statusCode, ms });
    });
    next();
  });

  app.get("/health", (_req, res) => res.json({ success: true, data: { status: "ok" }, message: "" }));

  app.use("/api/docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec, swaggerUiOptions));

  app.use("/api/auth", authRoutes);
  app.use("/api/products", productRoutes);
  app.use("/api/clients", clientRoutes);
  app.use("/api/orders", orderRoutes);
  app.use("/api/invoices", invoiceRoutes);
  app.use("/api/deliveries", deliveryRoutes);
  app.use("/api/payments", paymentRoutes);
  app.use("/api/expenses", expenseRoutes);
  app.use("/api/reports", reportRoutes);
  app.use("/api/users", userRoutes);
  app.use("/api/settings", settingRoutes);
  app.use("/api/suppliers", supplierRoutes);
  app.use("/api/supplier-invoices", supplierInvoiceRoutes);

  app.use(errorMiddleware);

  return app;
};

module.exports = { createApp };
