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
  _count?: {
    products: number;
    supplierInvoices: number;
  };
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

export type Client = {
  id: string;
  name: string;
  address: string;
  phone: string;
  creditBalance: string;
  createdAt: string;
};

export type OrderItem = {
  id: string;
  productId: string;
  quantity: number;
};

export type Order = {
  id: string;
  clientId: string;
  workerId: string;
  status: "pending" | "preparing" | "prepared" | "delivering" | "completed";
  createdAt: string;
  client?: Client;
  worker?: { id: string; name: string; phone: string };
  items?: Array<OrderItem & { product?: Product }>;
  invoice?: Invoice | null;
};

export type Invoice = {
  id: string;
  orderId: string;
  totalAmount: string;
  paymentStatus: "paid" | "unpaid" | "partial";
  createdAt: string;
  order?: Order;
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

export type Payment = {
  id: string;
  clientId: string;
  invoiceId: string;
  amount: string;
  paymentMethod: "cash" | "card" | "transfer" | "mobile_payment";
  paymentDate: string;
  createdAt: string;
  client?: Client;
  invoice?: Invoice;
};

export type Expense = {
  id: string;
  category: string;
  description: string | null;
  amount: string;
  expenseDate: string;
  createdAt: string;
};

export type User = {
  id: string;
  name: string;
  phone: string;
  role: "admin" | "stock_manager" | "delivery_worker";
  createdAt: string;
};

