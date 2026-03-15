const PDFDocument = require("pdfkit");
const { Prisma } = require("@prisma/client");

const toDecimal = (value) => {
  if (value instanceof Prisma.Decimal) return value;
  if (value === null || value === undefined) return new Prisma.Decimal(0);
  return new Prisma.Decimal(value);
};

const money = (value) => toDecimal(value).toFixed(2);

const safe = (value) => (value === null || value === undefined ? "" : String(value));

const drawKeyValue = (doc, x, y, key, value) => {
  doc.font("Helvetica-Bold").fontSize(9).text(key, x, y, { continued: true });
  doc.font("Helvetica").fontSize(9).text(` ${safe(value)}`);
};

const drawTableHeader = (doc, y, cols) => {
  doc.font("Helvetica-Bold").fontSize(9);
  doc.text("Product", cols.product, y);
  doc.text("Qty", cols.qty, y, { width: cols.unit - cols.qty - 6, align: "right" });
  doc.text("Unit", cols.unit, y, { width: cols.total - cols.unit - 6, align: "right" });
  doc.text("Total", cols.total, y, { width: cols.right - cols.total, align: "right" });
  doc.moveTo(cols.left, y + 14).lineTo(cols.right, y + 14).strokeColor("#d0d0d0").stroke();
  doc.strokeColor("#000000");
};

const ensureSpace = (doc, y, heightNeeded, cols, headerY) => {
  const bottom = doc.page.height - doc.page.margins.bottom;
  if (y + heightNeeded <= bottom) return { y, headerY };
  doc.addPage();
  const nextY = doc.page.margins.top;
  drawTableHeader(doc, nextY, cols);
  return { y: nextY + 22, headerY: nextY };
};

const generateInvoicePdfBuffer = async ({ invoice }) => {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ size: "A4", margin: 40 });
    const chunks = [];
    doc.on("data", (c) => chunks.push(c));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);

    const cols = {
      left: doc.page.margins.left,
      right: doc.page.width - doc.page.margins.right,
      product: doc.page.margins.left,
      qty: 320,
      unit: 380,
      total: 460
    };

    const createdAt = invoice?.createdAt ? new Date(invoice.createdAt) : null;
    const client = invoice?.order?.client ?? null;
    const worker = invoice?.order?.worker ?? null;
    const items = invoice?.order?.items ?? [];

    doc.font("Helvetica-Bold").fontSize(18).text("INVOICE");
    doc.moveDown(0.5);

    drawKeyValue(doc, cols.left, doc.y, "Invoice ID:", invoice.id);
    drawKeyValue(doc, cols.left, doc.y, "Order ID:", invoice.orderId);
    drawKeyValue(doc, cols.left, doc.y, "Date:", createdAt ? createdAt.toLocaleString() : "");
    drawKeyValue(doc, cols.left, doc.y, "Payment Status:", invoice.paymentStatus);

    doc.moveDown(0.8);
    doc.moveTo(cols.left, doc.y).lineTo(cols.right, doc.y).strokeColor("#d0d0d0").stroke();
    doc.strokeColor("#000000");
    doc.moveDown(0.8);

    doc.font("Helvetica-Bold").fontSize(11).text("Client");
    doc.font("Helvetica").fontSize(10);
    doc.text(safe(client?.name));
    doc.text(safe(client?.address));
    doc.text(safe(client?.phone));

    doc.moveDown(0.5);
    doc.font("Helvetica-Bold").fontSize(11).text("Worker");
    doc.font("Helvetica").fontSize(10);
    doc.text(worker ? `${safe(worker.name)} (${safe(worker.phone)})` : "");

    doc.moveDown(1);

    const tableHeaderY = doc.y;
    drawTableHeader(doc, tableHeaderY, cols);
    let y = tableHeaderY + 22;

    doc.font("Helvetica").fontSize(9);

    let computedTotal = new Prisma.Decimal(0);
    for (const it of items) {
      const product = it.product;
      const qty = Number(it.quantity ?? 0);
      const unitPrice = product?.salePrice ?? 0;
      const lineTotal = toDecimal(unitPrice).mul(qty);
      computedTotal = computedTotal.plus(lineTotal);

      const next = ensureSpace(doc, y, 20, cols, tableHeaderY);
      y = next.y;

      doc.text(safe(product?.name ?? it.productId), cols.product, y, { width: cols.qty - cols.product - 10 });
      doc.text(String(qty), cols.qty, y, { width: cols.unit - cols.qty - 6, align: "right" });
      doc.text(money(unitPrice), cols.unit, y, { width: cols.total - cols.unit - 6, align: "right" });
      doc.text(money(lineTotal), cols.total, y, { width: cols.right - cols.total, align: "right" });
      y += 18;
    }

    y += 6;
    const bottom = doc.page.height - doc.page.margins.bottom;
    if (y + 90 > bottom) {
      doc.addPage();
      y = doc.page.margins.top;
    }

    doc.moveTo(cols.left, y).lineTo(cols.right, y).strokeColor("#d0d0d0").stroke();
    doc.strokeColor("#000000");
    y += 12;

    const totalAmount = invoice.totalAmount ?? computedTotal;
    doc.font("Helvetica-Bold").fontSize(11).text("Total", cols.total, y, { width: cols.right - cols.total, align: "right" });
    doc.font("Helvetica").fontSize(11).text(money(totalAmount), cols.total, y + 16, { width: cols.right - cols.total, align: "right" });

    doc.end();
  });
};

module.exports = { generateInvoicePdfBuffer };

