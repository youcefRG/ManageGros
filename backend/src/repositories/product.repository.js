const { prisma } = require("../config/database");

const listProducts = async ({ search, category, skip, take }) => {
  const where = {};
  if (category) where.category = category;
  if (search) where.name = { contains: search, mode: "insensitive" };

  const [items, total] = await Promise.all([
    prisma.product.findMany({ where, orderBy: { createdAt: "desc" }, skip, take }),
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
