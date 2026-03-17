export type Product = {
  id: string;
  name: string;
  category: string;
  barcode?: string;
  supplierId?: string;
  purchasePrice: string;
  salePrice: string;
  stockQuantity: number;
  createdAt: string;
  supplier?: Supplier;
};

export type Supplier = {
  id: string;
  name: string;
  contactName?: string;
  phone?: string;
  email?: string;
  address?: string;
  taxId?: string;
  registryNumber?: string;
  depositDate?: string;
  balance: string;
  createdAt: string;
  products?: Product[];
  supplierInvoices?: SupplierInvoice[];
};

export type SupplierInvoice = {
  id: string;
  supplierId: string;
  invoiceNumber: string;
  totalAmount: string;
  paidAmount: string;
  status: "paid" | "unpaid" | "partial";
  dueDate?: string;
  createdAt: string;
};

export type Order = {
  id: string;
  clientId: string;
  workerId: string;
  status: "pending" | "preparing" | "delivering" | "completed";
  createdAt: string;
  client?: { name: string; phone: string };
  items?: Array<{ id: string; productId: string; quantity: number; product?: Product }>;
};

export type StockMovement = {
  id: string;
  productId: string;
  product?: Product;
  quantity: number;
  movementType: "in" | "out" | "adjustment";
  createdAt: string;
  user?: { name: string };
};

export type User = {
  id: string;
  name: string;
  phone: string;
  role: "admin" | "stock_manager" | "delivery_worker";
  createdAt: string;
};

export type Delivery = {
  id: string;
  orderId: string;
  workerId: string;
  vehicle: string | null;
  deliveryStatus: "assigned" | "picked_up" | "on_the_way" | "delivered" | "failed";
  startedAt: string | null;
  completedAt: string | null;
  createdAt: string;
  order?: Order;
  worker?: { id: string; name: string; phone: string };
};
