const { ApiError } = require("../utils/api-error");
const clientRepo = require("../repositories/client.repository");

const list = async ({ search, pagination }) => {
  return clientRepo.listClients({ search, ...pagination });
};

const create = async (input) => {
  return clientRepo.createClient({
    name: input.name,
    address: input.address,
    phone: input.phone,
    creditBalance: input.creditBalance ?? 0
  });
};

const update = async (id, input) => {
  const existing = await clientRepo.getClientById(id);
  if (!existing) throw new ApiError(404, "Not found");
  return clientRepo.updateClient(id, {
    name: input.name ?? undefined,
    address: input.address ?? undefined,
    phone: input.phone ?? undefined,
    creditBalance: typeof input.creditBalance === "number" ? input.creditBalance : undefined
  });
};

const remove = async (id) => {
  const existing = await clientRepo.getClientById(id);
  if (!existing) throw new ApiError(404, "Not found");
  await clientRepo.deleteClient(id);
  return true;
};

module.exports = { list, create, update, remove };
