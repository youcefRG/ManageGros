const { prisma } = require("../config/database");

const listProducts = async ({ search, category, supplierId, skip, take }) => {
  const where = {};
  if (category) where.category = category;
  if (supplierId) where.supplierId = supplierId;
  if (search) {
    where.OR = [
      { name: { contains: search, mode: "insensitive" } },
      { barcode: { equals: search } }
    ];
  }

  const [items, total] = await Promise.all([
    prisma.product.findMany({ 
      where, 
      orderBy: { createdAt: "desc" }, 
      skip, 
      take,
      include: { supplier: true }
    }),
    prisma.product.count({ where })
  ]);

  return { items, total };
};

const getProductById = async (id) => {
  return prisma.product.findUnique({ where: { id } });
};

const createProduct = async (data) => {
  return prisma.product.create({ data });
};

const updateProduct = async (id, data) => {
  return prisma.product.update({ where: { id }, data });
};

const deleteProduct = async (id) => {
  return prisma.product.delete({ where: { id } });
};

module.exports = { listProducts, getProductById, createProduct, updateProduct, deleteProduct };
