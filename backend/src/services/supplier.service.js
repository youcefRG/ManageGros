const { ApiError } = require("../utils/api-error");
const supplierRepo = require("../repositories/supplier.repository");

const list = async ({ search, pagination }) => {
  return supplierRepo.listSuppliers({ search, ...pagination });
};

const getById = async (id) => {
  const supplier = await supplierRepo.getSupplierById(id);
  if (!supplier) throw new ApiError(404, "Supplier not found");
  return supplier;
};

const create = async (data) => {
  return supplierRepo.createSupplier(data);
};

const update = async (id, data) => {
  const existing = await supplierRepo.getSupplierById(id);
  if (!existing) throw new ApiError(404, "Supplier not found");
  return supplierRepo.updateSupplier(id, data);
};

const remove = async (id) => {
  const existing = await supplierRepo.getSupplierById(id);
  if (!existing) throw new ApiError(404, "Supplier not found");
  return supplierRepo.deleteSupplier(id);
};

module.exports = {
  list,
  getById,
  create,
  update,
  remove
};
