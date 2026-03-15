const swaggerSpec = {
  openapi: "3.0.3",
  info: {
    title: "Wholesale Distribution Management API",
    version: "1.0.0"
  },
  servers: [{ url: "/api" }],
  components: {
    securitySchemes: {
      bearerAuth: { type: "http", scheme: "bearer", bearerFormat: "JWT" }
    },
    schemas: {
      ApiResponse: {
        type: "object",
        properties: {
          success: { type: "boolean" },
          data: {},
          message: { type: "string" }
        },
        required: ["success", "data", "message"]
      },
      User: {
        type: "object",
        properties: {
          id: { type: "string" },
          name: { type: "string" },
          phone: { type: "string" },
          role: { type: "string", enum: ["admin", "stock_manager", "delivery_worker"] },
          createdAt: { type: "string", format: "date-time" }
        }
      },
      Client: {
        type: "object",
        properties: {
          id: { type: "string" },
          name: { type: "string" },
          address: { type: "string" },
          phone: { type: "string" },
          creditBalance: { type: "number" },
          createdAt: { type: "string", format: "date-time" }
        }
      },
      Product: {
        type: "object",
        properties: {
          id: { type: "string" },
          name: { type: "string" },
          category: { type: "string" },
          purchasePrice: { type: "number" },
          salePrice: { type: "number" },
          stockQuantity: { type: "integer" },
          createdAt: { type: "string", format: "date-time" }
        }
      },
      OrderItem: {
        type: "object",
        properties: {
          id: { type: "string" },
          productId: { type: "string" },
          quantity: { type: "integer" }
        }
      },
      Order: {
        type: "object",
        properties: {
          id: { type: "string" },
          clientId: { type: "string" },
          workerId: { type: "string" },
          status: { type: "string", enum: ["pending", "preparing", "delivering", "completed"] },
          createdAt: { type: "string", format: "date-time" },
          items: { type: "array", items: { $ref: "#/components/schemas/OrderItem" } }
        }
      },
      Invoice: {
        type: "object",
        properties: {
          id: { type: "string" },
          orderId: { type: "string" },
          totalAmount: { type: "number" },
          paymentStatus: { type: "string", enum: ["paid", "unpaid", "partial"] },
          createdAt: { type: "string", format: "date-time" }
        }
      },
      Delivery: {
        type: "object",
        properties: {
          id: { type: "string" },
          orderId: { type: "string" },
          workerId: { type: "string" },
          vehicle: { type: "string", nullable: true },
          deliveryStatus: { type: "string", enum: ["assigned", "picked_up", "on_the_way", "delivered", "failed"] },
          startedAt: { type: "string", format: "date-time", nullable: true },
          completedAt: { type: "string", format: "date-time", nullable: true },
          createdAt: { type: "string", format: "date-time" }
        }
      },
      DeliveryEvent: {
        type: "object",
        properties: {
          id: { type: "string" },
          deliveryId: { type: "string" },
          eventType: {
            type: "string",
            enum: ["assigned", "pickup_confirmed", "route_started", "arrived_client", "delivery_confirmed", "delivery_failed"]
          },
          note: { type: "string", nullable: true },
          latitude: { type: "number", nullable: true },
          longitude: { type: "number", nullable: true },
          createdAt: { type: "string", format: "date-time" }
        }
      },
      Payment: {
        type: "object",
        properties: {
          id: { type: "string" },
          clientId: { type: "string" },
          invoiceId: { type: "string" },
          amount: { type: "number" },
          paymentMethod: { type: "string", enum: ["cash", "card", "transfer", "mobile_payment"] },
          paymentDate: { type: "string", format: "date-time" },
          createdAt: { type: "string", format: "date-time" }
        }
      },
      Expense: {
        type: "object",
        properties: {
          id: { type: "string" },
          category: { type: "string" },
          description: { type: "string", nullable: true },
          amount: { type: "number" },
          expenseDate: { type: "string", format: "date-time" },
          createdAt: { type: "string", format: "date-time" }
        }
      }
    }
  },
  security: [{ bearerAuth: [] }],
  paths: {
    "/auth/register": {
      post: {
        tags: ["Auth"],
        security: [],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  name: { type: "string" },
                  phone: { type: "string" },
                  password: { type: "string" },
                  role: { type: "string", enum: ["admin", "stock_manager", "delivery_worker"] }
                },
                required: ["name", "phone", "password", "role"]
              }
            }
          }
        },
        responses: {
          200: { description: "OK", content: { "application/json": { schema: { $ref: "#/components/schemas/ApiResponse" } } } }
        }
      }
    },
    "/auth/login": {
      post: {
        tags: ["Auth"],
        security: [],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: { phone: { type: "string" }, password: { type: "string" } },
                required: ["phone", "password"]
              }
            }
          }
        },
        responses: {
          200: { description: "OK", content: { "application/json": { schema: { $ref: "#/components/schemas/ApiResponse" } } } }
        }
      }
    },
    "/auth/me": {
      get: {
        tags: ["Auth"],
        responses: {
          200: { description: "OK", content: { "application/json": { schema: { $ref: "#/components/schemas/ApiResponse" } } } },
          401: { description: "Unauthorized" }
        }
      }
    },
    "/products": {
      get: {
        tags: ["Products"],
        parameters: [
          { name: "page", in: "query", schema: { type: "integer" } },
          { name: "limit", in: "query", schema: { type: "integer" } },
          { name: "search", in: "query", schema: { type: "string" } },
          { name: "category", in: "query", schema: { type: "string" } }
        ],
        responses: { 200: { description: "OK", content: { "application/json": { schema: { $ref: "#/components/schemas/ApiResponse" } } } } }
      },
      post: {
        tags: ["Products"],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  name: { type: "string" },
                  category: { type: "string" },
                  purchasePrice: { type: "number" },
                  salePrice: { type: "number" },
                  stockQuantity: { type: "integer" }
                },
                required: ["name", "category", "purchasePrice", "salePrice", "stockQuantity"]
              }
            }
          }
        },
        responses: { 200: { description: "OK", content: { "application/json": { schema: { $ref: "#/components/schemas/ApiResponse" } } } } }
      }
    },
    "/products/{id}": {
      get: {
        tags: ["Products"],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
        responses: { 200: { description: "OK", content: { "application/json": { schema: { $ref: "#/components/schemas/ApiResponse" } } } }, 404: { description: "Not found" } }
      },
      put: {
        tags: ["Products"],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
        requestBody: { required: true, content: { "application/json": { schema: { type: "object" } } } },
        responses: { 200: { description: "OK", content: { "application/json": { schema: { $ref: "#/components/schemas/ApiResponse" } } } } }
      },
      delete: {
        tags: ["Products"],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
        responses: { 200: { description: "OK", content: { "application/json": { schema: { $ref: "#/components/schemas/ApiResponse" } } } } }
      }
    },
    "/clients": {
      get: {
        tags: ["Clients"],
        parameters: [
          { name: "page", in: "query", schema: { type: "integer" } },
          { name: "limit", in: "query", schema: { type: "integer" } },
          { name: "search", in: "query", schema: { type: "string" } }
        ],
        responses: { 200: { description: "OK", content: { "application/json": { schema: { $ref: "#/components/schemas/ApiResponse" } } } } }
      },
      post: {
        tags: ["Clients"],
        requestBody: { required: true, content: { "application/json": { schema: { type: "object" } } } },
        responses: { 200: { description: "OK", content: { "application/json": { schema: { $ref: "#/components/schemas/ApiResponse" } } } } }
      }
    },
    "/clients/{id}": {
      put: {
        tags: ["Clients"],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
        requestBody: { required: true, content: { "application/json": { schema: { type: "object" } } } },
        responses: { 200: { description: "OK", content: { "application/json": { schema: { $ref: "#/components/schemas/ApiResponse" } } } } }
      },
      delete: {
        tags: ["Clients"],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
        responses: { 200: { description: "OK", content: { "application/json": { schema: { $ref: "#/components/schemas/ApiResponse" } } } } }
      }
    },
    "/orders": {
      get: {
        tags: ["Orders"],
        parameters: [
          { name: "page", in: "query", schema: { type: "integer" } },
          { name: "limit", in: "query", schema: { type: "integer" } },
          { name: "status", in: "query", schema: { type: "string" } },
          { name: "clientId", in: "query", schema: { type: "string" } },
          { name: "workerId", in: "query", schema: { type: "string" } }
        ],
        responses: { 200: { description: "OK", content: { "application/json": { schema: { $ref: "#/components/schemas/ApiResponse" } } } } }
      },
      post: {
        tags: ["Orders"],
        requestBody: { required: true, content: { "application/json": { schema: { type: "object" } } } },
        responses: { 200: { description: "OK", content: { "application/json": { schema: { $ref: "#/components/schemas/ApiResponse" } } } } }
      }
    },
    "/orders/{id}": {
      get: {
        tags: ["Orders"],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
        responses: { 200: { description: "OK", content: { "application/json": { schema: { $ref: "#/components/schemas/ApiResponse" } } } } }
      },
      put: {
        tags: ["Orders"],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
        requestBody: { required: true, content: { "application/json": { schema: { type: "object" } } } },
        responses: { 200: { description: "OK", content: { "application/json": { schema: { $ref: "#/components/schemas/ApiResponse" } } } } }
      }
    },
    "/invoices": {
      get: {
        tags: ["Invoices"],
        parameters: [
          { name: "page", in: "query", schema: { type: "integer" } },
          { name: "limit", in: "query", schema: { type: "integer" } }
        ],
        responses: { 200: { description: "OK", content: { "application/json": { schema: { $ref: "#/components/schemas/ApiResponse" } } } } }
      },
      post: {
        tags: ["Invoices"],
        requestBody: { required: true, content: { "application/json": { schema: { type: "object" } } } },
        responses: { 200: { description: "OK", content: { "application/json": { schema: { $ref: "#/components/schemas/ApiResponse" } } } } }
      }
    },
    "/invoices/{id}": {
      get: {
        tags: ["Invoices"],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
        responses: { 200: { description: "OK", content: { "application/json": { schema: { $ref: "#/components/schemas/ApiResponse" } } } } }
      }
    },
    "/invoices/{id}/pdf": {
      get: {
        tags: ["Invoices"],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
        responses: {
          200: {
            description: "OK",
            content: {
              "application/pdf": { schema: { type: "string", format: "binary" } }
            }
          }
        }
      }
    },
    "/reports/sales": {
      get: {
        tags: ["Reports"],
        parameters: [
          { name: "from", in: "query", schema: { type: "string", format: "date-time" } },
          { name: "to", in: "query", schema: { type: "string", format: "date-time" } }
        ],
        responses: { 200: { description: "OK", content: { "application/json": { schema: { $ref: "#/components/schemas/ApiResponse" } } } } }
      }
    },
    "/reports/products": {
      get: {
        tags: ["Reports"],
        responses: { 200: { description: "OK", content: { "application/json": { schema: { $ref: "#/components/schemas/ApiResponse" } } } } }
      }
    },
    "/reports/clients": {
      get: {
        tags: ["Reports"],
        responses: { 200: { description: "OK", content: { "application/json": { schema: { $ref: "#/components/schemas/ApiResponse" } } } } }
      }
    },
    "/reports/profit": {
      get: {
        tags: ["Reports"],
        parameters: [
          { name: "from", in: "query", schema: { type: "string", format: "date-time" } },
          { name: "to", in: "query", schema: { type: "string", format: "date-time" } }
        ],
        responses: { 200: { description: "OK", content: { "application/json": { schema: { $ref: "#/components/schemas/ApiResponse" } } } } }
      }
    },
    "/reports/expenses": {
      get: {
        tags: ["Reports"],
        parameters: [
          { name: "from", in: "query", schema: { type: "string", format: "date-time" } },
          { name: "to", in: "query", schema: { type: "string", format: "date-time" } }
        ],
        responses: { 200: { description: "OK", content: { "application/json": { schema: { $ref: "#/components/schemas/ApiResponse" } } } } }
      }
    },
    "/reports/delivery-performance": {
      get: {
        tags: ["Reports"],
        parameters: [
          { name: "from", in: "query", schema: { type: "string", format: "date-time" } },
          { name: "to", in: "query", schema: { type: "string", format: "date-time" } }
        ],
        responses: { 200: { description: "OK", content: { "application/json": { schema: { $ref: "#/components/schemas/ApiResponse" } } } } }
      }
    },
    "/deliveries": {
      get: {
        tags: ["Deliveries"],
        parameters: [
          { name: "page", in: "query", schema: { type: "integer" } },
          { name: "limit", in: "query", schema: { type: "integer" } },
          { name: "status", in: "query", schema: { type: "string" } },
          { name: "workerId", in: "query", schema: { type: "string" } },
          { name: "orderId", in: "query", schema: { type: "string" } }
        ],
        responses: { 200: { description: "OK", content: { "application/json": { schema: { $ref: "#/components/schemas/ApiResponse" } } } } }
      }
    },
    "/deliveries/{id}": {
      get: {
        tags: ["Deliveries"],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
        responses: { 200: { description: "OK", content: { "application/json": { schema: { $ref: "#/components/schemas/ApiResponse" } } } } }
      }
    },
    "/deliveries/assign": {
      post: {
        tags: ["Deliveries"],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: { order_id: { type: "string" }, worker_id: { type: "string" }, vehicle: { type: "string" } },
                required: ["order_id", "worker_id"]
              }
            }
          }
        },
        responses: { 200: { description: "OK", content: { "application/json": { schema: { $ref: "#/components/schemas/ApiResponse" } } } } }
      }
    },
    "/deliveries/start/{delivery_id}": {
      post: {
        tags: ["Deliveries"],
        parameters: [{ name: "delivery_id", in: "path", required: true, schema: { type: "string" } }],
        responses: { 200: { description: "OK", content: { "application/json": { schema: { $ref: "#/components/schemas/ApiResponse" } } } } }
      }
    },
    "/deliveries/complete/{delivery_id}": {
      post: {
        tags: ["Deliveries"],
        parameters: [{ name: "delivery_id", in: "path", required: true, schema: { type: "string" } }],
        responses: { 200: { description: "OK", content: { "application/json": { schema: { $ref: "#/components/schemas/ApiResponse" } } } } }
      }
    },
    "/deliveries/events": {
      post: {
        tags: ["Deliveries"],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  delivery_id: { type: "string" },
                  event_type: {
                    type: "string",
                    enum: ["assigned", "pickup_confirmed", "route_started", "arrived_client", "delivery_confirmed", "delivery_failed"]
                  },
                  note: { type: "string" },
                  latitude: { type: "number" },
                  longitude: { type: "number" }
                },
                required: ["delivery_id", "event_type"]
              }
            }
          }
        },
        responses: { 200: { description: "OK", content: { "application/json": { schema: { $ref: "#/components/schemas/ApiResponse" } } } } }
      }
    },
    "/deliveries/proofs": {
      post: {
        tags: ["Deliveries"],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: { delivery_id: { type: "string" }, photo_url: { type: "string" }, signature_url: { type: "string" } },
                required: ["delivery_id"]
              }
            }
          }
        },
        responses: { 200: { description: "OK", content: { "application/json": { schema: { $ref: "#/components/schemas/ApiResponse" } } } } }
      }
    },
    "/payments": {
      get: {
        tags: ["Payments"],
        parameters: [
          { name: "page", in: "query", schema: { type: "integer" } },
          { name: "limit", in: "query", schema: { type: "integer" } },
          { name: "clientId", in: "query", schema: { type: "string" } },
          { name: "invoiceId", in: "query", schema: { type: "string" } },
          { name: "paymentMethod", in: "query", schema: { type: "string" } },
          { name: "from", in: "query", schema: { type: "string", format: "date-time" } },
          { name: "to", in: "query", schema: { type: "string", format: "date-time" } }
        ],
        responses: { 200: { description: "OK", content: { "application/json": { schema: { $ref: "#/components/schemas/ApiResponse" } } } } }
      },
      post: {
        tags: ["Payments"],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  client_id: { type: "string" },
                  invoice_id: { type: "string" },
                  amount: { type: "number" },
                  payment_method: { type: "string", enum: ["cash", "card", "transfer", "mobile_payment"] }
                },
                required: ["client_id", "invoice_id", "amount", "payment_method"]
              }
            }
          }
        },
        responses: { 200: { description: "OK", content: { "application/json": { schema: { $ref: "#/components/schemas/ApiResponse" } } } } }
      }
    },
    "/payments/{id}": {
      get: {
        tags: ["Payments"],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
        responses: { 200: { description: "OK", content: { "application/json": { schema: { $ref: "#/components/schemas/ApiResponse" } } } }, 404: { description: "Not found" } }
      }
    },
    "/users": {
      get: {
        tags: ["Users"],
        parameters: [
          { name: "page", in: "query", schema: { type: "integer" } },
          { name: "limit", in: "query", schema: { type: "integer" } },
          { name: "role", in: "query", schema: { type: "string" } },
          { name: "search", in: "query", schema: { type: "string" } }
        ],
        responses: { 200: { description: "OK", content: { "application/json": { schema: { $ref: "#/components/schemas/ApiResponse" } } } } }
      },
      post: {
        tags: ["Users"],
        requestBody: { required: true, content: { "application/json": { schema: { type: "object" } } } },
        responses: { 200: { description: "OK", content: { "application/json": { schema: { $ref: "#/components/schemas/ApiResponse" } } } } }
      }
    },
    "/users/{id}": {
      put: {
        tags: ["Users"],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
        requestBody: { required: true, content: { "application/json": { schema: { type: "object" } } } },
        responses: { 200: { description: "OK", content: { "application/json": { schema: { $ref: "#/components/schemas/ApiResponse" } } } } }
      },
      delete: {
        tags: ["Users"],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
        responses: { 200: { description: "OK", content: { "application/json": { schema: { $ref: "#/components/schemas/ApiResponse" } } } } }
      }
    },
    "/expenses": {
      get: {
        tags: ["Expenses"],
        parameters: [
          { name: "page", in: "query", schema: { type: "integer" } },
          { name: "limit", in: "query", schema: { type: "integer" } },
          { name: "category", in: "query", schema: { type: "string" } },
          { name: "from", in: "query", schema: { type: "string", format: "date-time" } },
          { name: "to", in: "query", schema: { type: "string", format: "date-time" } }
        ],
        responses: { 200: { description: "OK", content: { "application/json": { schema: { $ref: "#/components/schemas/ApiResponse" } } } } }
      },
      post: {
        tags: ["Expenses"],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: { category: { type: "string" }, description: { type: "string" }, amount: { type: "number" } },
                required: ["category", "amount"]
              }
            }
          }
        },
        responses: { 200: { description: "OK", content: { "application/json": { schema: { $ref: "#/components/schemas/ApiResponse" } } } } }
      }
    }
  }
};

const swaggerUiOptions = {
  explorer: true
};

module.exports = { swaggerSpec, swaggerUiOptions };
