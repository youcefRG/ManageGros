const { prisma } = require("../config/database");

const listSuppliers = async ({ search, skip, take }) => {
  const where = {};
  if (search) {
    where.OR = [
      { name: { contains: search, mode: "insensitive" } },
      { contactName: { contains: search, mode: "insensitive" } },
      { email: { contains: search, mode: "insensitive" } },
      { phone: { contains: search, mode: "insensitive" } },
      { registryNumber: { contains: search, mode: "insensitive" } }
    ];
  }

  const [items, total] = await Promise.all([
    prisma.supplier.findMany({ 
      where, 
      orderBy: { createdAt: "desc" }, 
      skip, 
      take,
      include: {
        _count: {
          select: { products: true, supplierInvoices: true }
        }
      }
    }),
    prisma.supplier.count({ where })
  ]);

  return { items, total };
};

const getSupplierById = async (id) => {
  return prisma.supplier.findUnique({ 
    where: { id },
    include: {
      products: true,
      supplierInvoices: {
        orderBy: { createdAt: "desc" }
      }
    }
  });
};

const createSupplier = async (data) => {
  return prisma.supplier.create({ data });
};

const updateSupplier = async (id, data) => {
  return prisma.supplier.update({ where: { id }, data });
};

const deleteSupplier = async (id) => {
  return prisma.supplier.delete({ where: { id } });
};

module.exports = { 
  listSuppliers, 
  getSupplierById, 
  createSupplier, 
  updateSupplier, 
  deleteSupplier 
};
