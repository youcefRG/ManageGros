const { prisma } = require("../config/database");

const listClients = async ({ search, skip, take }) => {
  const where = {};
  if (search) {
    where.OR = [
      { name: { contains: search, mode: "insensitive" } },
      { phone: { contains: search, mode: "insensitive" } }
    ];
  }

  const [items, total] = await Promise.all([
    prisma.client.findMany({ where, orderBy: { createdAt: "desc" }, skip, take }),
    prisma.client.count({ where })
  ]);

  return { items, total };
};

const getClientById = async (id) => {
  return prisma.client.findUnique({ where: { id } });
};

const createClient = async (data) => {
  return prisma.client.create({ data });
};

const updateClient = async (id, data) => {
  return prisma.client.update({ where: { id }, data });
};

const deleteClient = async (id) => {
  return prisma.client.delete({ where: { id } });
};

module.exports = { listClients, getClientById, createClient, updateClient, deleteClient };
