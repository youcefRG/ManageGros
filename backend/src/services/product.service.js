const { prisma } = require("../config/database");
const { ApiError } = require("../utils/api-error");
const productRepo = require("../repositories/product.repository");

const list = async ({ search, category, supplierId, pagination }) => {
  return productRepo.listProducts({ search, category, supplierId, ...pagination });
};

const getById = async (id) => {
  const product = await productRepo.getProductById(id);
  if (!product) throw new ApiError(404, "Not found");
  return product;
};

const create = async (input) => {
  return prisma.$transaction(async (tx) => {
    const product = await tx.product.create({
      data: {
        name: input.name,
        category: input.category,
        barcode: input.barcode,
        supplierId: input.supplierId,
        purchasePrice: input.purchasePrice,
        salePrice: input.salePrice,
        stockQuantity: input.stockQuantity
      }
    });

    if (input.stockQuantity > 0) {
      await tx.stockMovement.create({
        data: { productId: product.id, quantity: input.stockQuantity, movementType: "in" }
      });
    }

    return product;
  });
};

const update = async (id, input) => {
  return prisma.$transaction(async (tx) => {
    const current = await tx.product.findUnique({ where: { id } });
    if (!current) throw new ApiError(404, "Not found");

    let newStock = current.stockQuantity;
    if (typeof input.stockQuantity === "number") {
      newStock = input.stockQuantity;
      if (newStock < 0) throw new ApiError(400, "Stock cannot be negative");
    }

    const updated = await tx.product.update({
      where: { id },
      data: {
        name: input.name ?? undefined,
        category: input.category ?? undefined,
        barcode: input.barcode ?? undefined,
        supplierId: input.supplierId ?? undefined,
        purchasePrice: input.purchasePrice ?? undefined,
        salePrice: input.salePrice ?? undefined,
        stockQuantity: typeof input.stockQuantity === "number" ? newStock : undefined
      }
    });

    if (typeof input.stockQuantity === "number" && newStock !== current.stockQuantity) {
      const delta = newStock - current.stockQuantity;
      await tx.stockMovement.create({
        data: { productId: id, quantity: Math.abs(delta), movementType: "adjustment" }
      });
    }

    return updated;
  });
};

const remove = async (id) => {
  const product = await productRepo.getProductById(id);
  if (!product) throw new ApiError(404, "Not found");
  await productRepo.deleteProduct(id);
  return true;
};

module.exports = { list, getById, create, update, remove };
