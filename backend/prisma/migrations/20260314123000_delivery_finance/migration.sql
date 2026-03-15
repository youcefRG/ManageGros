CREATE TYPE "DeliveryStatus" AS ENUM ('assigned', 'picked_up', 'on_the_way', 'delivered', 'failed');
CREATE TYPE "DeliveryEventType" AS ENUM ('assigned', 'pickup_confirmed', 'route_started', 'arrived_client', 'delivery_confirmed', 'delivery_failed');
CREATE TYPE "PaymentMethod" AS ENUM ('cash', 'card', 'transfer', 'mobile_payment');
CREATE TYPE "LedgerEntryType" AS ENUM ('income', 'expense');
CREATE TYPE "LedgerReferenceType" AS ENUM ('payment', 'expense');

CREATE TABLE "deliveries" (
    "id" TEXT NOT NULL,
    "order_id" TEXT NOT NULL,
    "worker_id" TEXT NOT NULL,
    "vehicle" TEXT,
    "delivery_status" "DeliveryStatus" NOT NULL DEFAULT 'assigned',
    "started_at" TIMESTAMP(3),
    "completed_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "deliveries_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "delivery_events" (
    "id" TEXT NOT NULL,
    "delivery_id" TEXT NOT NULL,
    "event_type" "DeliveryEventType" NOT NULL,
    "note" TEXT,
    "latitude" DECIMAL(9,6),
    "longitude" DECIMAL(9,6),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "delivery_events_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "delivery_proofs" (
    "id" TEXT NOT NULL,
    "delivery_id" TEXT NOT NULL,
    "photo_url" TEXT,
    "signature_url" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "delivery_proofs_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "payments" (
    "id" TEXT NOT NULL,
    "client_id" TEXT NOT NULL,
    "invoice_id" TEXT NOT NULL,
    "amount" DECIMAL(12,2) NOT NULL,
    "payment_method" "PaymentMethod" NOT NULL,
    "payment_date" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "payments_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "expenses" (
    "id" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "description" TEXT,
    "amount" DECIMAL(12,2) NOT NULL,
    "expense_date" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "expenses_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "ledger" (
    "id" TEXT NOT NULL,
    "reference_type" "LedgerReferenceType" NOT NULL,
    "reference_id" TEXT NOT NULL,
    "amount" DECIMAL(12,2) NOT NULL,
    "entry_type" "LedgerEntryType" NOT NULL,
    "payment_id" TEXT,
    "expense_id" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "ledger_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "deliveries_order_id_key" ON "deliveries"("order_id");
CREATE INDEX "deliveries_worker_id_idx" ON "deliveries"("worker_id");
CREATE INDEX "deliveries_delivery_status_idx" ON "deliveries"("delivery_status");

CREATE INDEX "delivery_events_delivery_id_idx" ON "delivery_events"("delivery_id");
CREATE INDEX "delivery_events_event_type_idx" ON "delivery_events"("event_type");

CREATE UNIQUE INDEX "delivery_proofs_delivery_id_key" ON "delivery_proofs"("delivery_id");

CREATE INDEX "payments_client_id_idx" ON "payments"("client_id");
CREATE INDEX "payments_invoice_id_idx" ON "payments"("invoice_id");
CREATE INDEX "payments_payment_method_idx" ON "payments"("payment_method");

CREATE INDEX "expenses_category_idx" ON "expenses"("category");
CREATE INDEX "expenses_expense_date_idx" ON "expenses"("expense_date");

CREATE UNIQUE INDEX "ledger_reference_id_key" ON "ledger"("reference_id");
CREATE UNIQUE INDEX "ledger_payment_id_key" ON "ledger"("payment_id");
CREATE UNIQUE INDEX "ledger_expense_id_key" ON "ledger"("expense_id");
CREATE INDEX "ledger_reference_type_idx" ON "ledger"("reference_type");
CREATE INDEX "ledger_entry_type_idx" ON "ledger"("entry_type");

ALTER TABLE "deliveries" ADD CONSTRAINT "deliveries_order_id_fkey" FOREIGN KEY ("order_id") REFERENCES "orders"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "deliveries" ADD CONSTRAINT "deliveries_worker_id_fkey" FOREIGN KEY ("worker_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "delivery_events" ADD CONSTRAINT "delivery_events_delivery_id_fkey" FOREIGN KEY ("delivery_id") REFERENCES "deliveries"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "delivery_proofs" ADD CONSTRAINT "delivery_proofs_delivery_id_fkey" FOREIGN KEY ("delivery_id") REFERENCES "deliveries"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "payments" ADD CONSTRAINT "payments_client_id_fkey" FOREIGN KEY ("client_id") REFERENCES "clients"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "payments" ADD CONSTRAINT "payments_invoice_id_fkey" FOREIGN KEY ("invoice_id") REFERENCES "invoices"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "ledger" ADD CONSTRAINT "ledger_payment_id_fkey" FOREIGN KEY ("payment_id") REFERENCES "payments"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "ledger" ADD CONSTRAINT "ledger_expense_id_fkey" FOREIGN KEY ("expense_id") REFERENCES "expenses"("id") ON DELETE CASCADE ON UPDATE CASCADE;
