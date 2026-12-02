
import React, { useMemo, useState } from "react";
import {
  BarChart3,
  TrendingUp,
  ShoppingBag,
  Users,
  Package,
  Truck,
  Star,
  Download,
  CalendarDays,
  IndianRupee,
  FileSpreadsheet,
  RefreshCw,
  ClipboardList,
} from "lucide-react";

const STORAGE_KEYS = {
  orders: "packmate_orders",
  customers: "packmate_customers",
  inventory: "packmate_inventory",
  shipping: "packmate_shipping",
  reviews: "packmate_reviews",
  quotations: "packmate_quotations",
  packaging: "packmate_custom_packaging",
  products: "packmate_products",
};

const readStorage = (key) => {
  try {
    const value = JSON.parse(localStorage.getItem(key) || "[]");
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
};

const getValue = (item, keys, fallback = 0) => {
  for (const key of keys) {
    const value = item?.[key];
    if (value !== undefined && value !== null && value !== "") {
      return value;
    }
  }
  return fallback;
};

const getDate = (item) => {
  const value = getValue(item, [
    "createdAt",
    "orderDate",
    "date",
    "createdOn",
    "shippingDate",
    "requestDate",
    "joinedDate",
  ], "");

  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
};

const getAmount = (item) =>
  Number(
    getValue(item, [
      "totalAmount",
      "grandTotal",
      "orderTotal",
      "payableAmount",
      "total",
      "amount",
      "finalAmount",
      "price",
    ], 0)
  ) || 0;

const normalize = (value) =>
  String(value || "").toLowerCase().replace(/[_-]/g, " ").trim();

const formatCurrency = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);

const formatDate = (value) => {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const startOfDay = (date) => {
  const copy = new Date(date);
  copy.setHours(0, 0, 0, 0);
  return copy;
};

const getRange = (range, customStart, customEnd) => {
  const today = startOfDay(new Date());
  const end = new Date();
  end.setHours(23, 59, 59, 999);

  if (range === "all") {
    return { start: null, end: null };
  }

  if (range === "today") {
    return { start: today, end };
  }

  if (range === "week") {
    const start = new Date(today);
    start.setDate(start.getDate() - 6);
    return { start, end };
  }

  if (range === "year") {
    const start = new Date(today);
    start.setFullYear(start.getFullYear() - 1);
    return { start, end };
  }

  if (range === "custom") {
    return {
      start: customStart ? startOfDay(new Date(customStart)) : null,
      end: customEnd
        ? new Date(`${customEnd}T23:59:59`)
        : null,
    };
  }

  const start = new Date(today);
  start.setDate(start.getDate() - 29);
  return { start, end };
};

const inRange = (item, range) => {
  const date = getDate(item);
  if (!date) return range.start === null && range.end === null;

  if (range.start && date < range.start) return false;
  if (range.end && date > range.end) return false;
  return true;
};

function StatCard({ title, value, subtitle, icon: Icon, color }) {
  return (
    <div className="rounded-xl border border-[#e5e9f0] bg-white p-4 shadow-sm">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-[12px] font-medium text-gray-500">{title}</p>
          <h3 className="mt-2 text-[23px] font-bold text-gray-800">
            {value}
          </h3>
          <p className="mt-1 text-[11px] text-gray-400">{subtitle}</p>
        </div>
        <div
          className="flex h-10 w-10 items-center justify-center rounded-lg"
          style={{ backgroundColor: `${color}18`, color }}
        >
          <Icon size={20} />
        </div>
      </div>
    </div>
  );
}

function StatusBadge({ status }) {
  const value = normalize(status);

  let classes = "bg-gray-100 text-gray-600";

  if (
    ["delivered", "approved", "active", "paid", "completed"].includes(value)
  ) {
    classes = "bg-cyan-50 text-cyan-700";
  } else if (
    ["pending", "processing", "in review", "unpaid"].includes(value)
  ) {
    classes = "bg-amber-50 text-amber-700";
  } else if (
    ["shipped", "in transit", "sent"].includes(value)
  ) {
    classes = "bg-blue-50 text-blue-700";
  } else if (
    ["cancelled", "canceled", "rejected", "inactive", "failed"].includes(value)
  ) {
    classes = "bg-red-50 text-red-600";
  }

  return (
    <span className={`rounded-md px-2 py-1 text-[10px] font-semibold capitalize ${classes}`}>
      {status || "Unknown"}
    </span>
  );
}

function SectionTitle({ icon: Icon, title, description }) {
  return (
    <div className="mb-3 flex items-center gap-2">
      <div className="rounded-lg bg-orange-50 p-2 text-[#F0783C]">
        <Icon size={17} />
      </div>
      <div>
        <h3 className="text-[14px] font-bold text-gray-800">{title}</h3>
        <p className="text-[11px] text-gray-400">{description}</p>
      </div>
    </div>
  );
}

export default function Reports() {
  const [refreshKey, setRefreshKey] = useState(0);
  const [activeTab, setActiveTab] = useState("overview");
  const [rangeType, setRangeType] = useState("month");
  const [customStart, setCustomStart] = useState("");
  const [customEnd, setCustomEnd] = useState("");

  const data = useMemo(() => {
    return {
      orders: readStorage(STORAGE_KEYS.orders),
      customers: readStorage(STORAGE_KEYS.customers),
      inventory: readStorage(STORAGE_KEYS.inventory),
      shipping: readStorage(STORAGE_KEYS.shipping),
      reviews: readStorage(STORAGE_KEYS.reviews),
      quotations: readStorage(STORAGE_KEYS.quotations),
      packaging: readStorage(STORAGE_KEYS.packaging),
      products: readStorage(STORAGE_KEYS.products),
    };
  }, [refreshKey]);

  const range = useMemo(
    () => getRange(rangeType, customStart, customEnd),
    [rangeType, customStart, customEnd]
  );

  const report = useMemo(() => {
    const orders = data.orders.filter((item) => inRange(item, range));
    const customers = data.customers.filter((item) => inRange(item, range));
    const shipping = data.shipping.filter((item) => inRange(item, range));
    const reviews = data.reviews.filter((item) => inRange(item, range));
    const quotations = data.quotations.filter((item) => inRange(item, range));
    const packaging = data.packaging.filter((item) => inRange(item, range));

    const orderStatus = (item) =>
      normalize(getValue(item, ["status", "orderStatus"], ""));

    const paidOrders = orders.filter((item) => {
      const payment = normalize(
        getValue(item, ["paymentStatus", "payment_status"], "")
      );
      return ["paid", "completed", "success", "successful"].includes(payment);
    });

    const deliveredOrders = orders.filter((item) =>
      ["delivered", "completed"].includes(orderStatus(item))
    );

    const pendingOrders = orders.filter((item) =>
      ["pending", "placed", "order placed"].includes(orderStatus(item))
    );

    const processingOrders = orders.filter((item) =>
      ["processing", "confirmed", "packed"].includes(orderStatus(item))
    );

    const cancelledOrders = orders.filter((item) =>
      ["cancelled", "canceled"].includes(orderStatus(item))
    );

    const revenue = paidOrders.reduce((sum, item) => sum + getAmount(item), 0);
    const orderValue = orders.reduce((sum, item) => sum + getAmount(item), 0);

    const inventoryQty = data.inventory.reduce(
      (sum, item) =>
        sum +
        (Number(
          getValue(item, ["stock", "quantity", "availableStock", "currentStock"], 0)
        ) || 0),
      0
    );

    const lowStock = data.inventory.filter((item) => {
      const stock = Number(
        getValue(item, ["stock", "quantity", "availableStock", "currentStock"], 0)
      ) || 0;
      const minimum = Number(
        getValue(item, ["minStock", "minimumStock", "reorderLevel"], 0)
      ) || 0;
      return stock <= minimum;
    });

    const outOfStock = data.inventory.filter((item) => {
      const stock = Number(
        getValue(item, ["stock", "quantity", "availableStock", "currentStock"], 0)
      ) || 0;
      return stock <= 0;
    });

    const shippingStatus = (item) =>
      normalize(getValue(item, ["status", "shippingStatus"], ""));

    const deliveredShipping = shipping.filter((item) =>
      ["delivered", "completed"].includes(shippingStatus(item))
    );

    const transitShipping = shipping.filter((item) =>
      ["in transit", "shipped", "out for delivery"].includes(shippingStatus(item))
    );

    const pendingShipping = shipping.filter((item) =>
      ["pending", "processing", "ready to ship"].includes(shippingStatus(item))
    );

    const approvedReviews = reviews.filter(
      (item) => normalize(item.status) === "approved"
    );

    const averageRating = reviews.length
      ? reviews.reduce((sum, item) => sum + (Number(item.rating) || 0), 0) /
        reviews.length
      : 0;

    const quotationsApproved = quotations.filter(
      (item) => normalize(item.status) === "approved"
    );

    const quotationPending = quotations.filter(
      (item) => normalize(item.status) === "pending"
    );

    const topProducts = {};

    orders.forEach((order) => {
      const items = getValue(order, ["items", "products", "orderItems"], []);
      if (!Array.isArray(items)) return;

      items.forEach((item) => {
        const name = getValue(
          item,
          ["productName", "name", "title"],
          "Unnamed Product"
        );
        const qty = Number(
          getValue(item, ["quantity", "qty"], 1)
        ) || 1;

        topProducts[name] = (topProducts[name] || 0) + qty;
      });
    });

    const bestSelling = Object.entries(topProducts)
      .map(([name, quantity]) => ({ name, quantity }))
      .sort((a, b) => b.quantity - a.quantity)
      .slice(0, 5);

    const latestOrders = [...orders]
      .sort((a, b) => (getDate(b)?.getTime() || 0) - (getDate(a)?.getTime() || 0))
      .slice(0, 6);

    return {
      orders,
      customers,
      shipping,
      reviews,
      quotations,
      packaging,
      paidOrders,
      revenue,
      orderValue,
      pendingOrders,
      processingOrders,
      deliveredOrders,
      cancelledOrders,
      inventoryQty,
      lowStock,
      outOfStock,
      deliveredShipping,
      transitShipping,
      pendingShipping,
      approvedReviews,
      averageRating,
      quotationsApproved,
      quotationPending,
      bestSelling,
      latestOrders,
    };
  }, [data, range]);

  const tabs = [
    { id: "overview", label: "Overview", icon: BarChart3 },
    { id: "sales", label: "Sales", icon: IndianRupee },
    { id: "orders", label: "Orders", icon: ShoppingBag },
    { id: "inventory", label: "Inventory", icon: Package },
    { id: "customers", label: "Customers", icon: Users },
    { id: "shipping", label: "Shipping", icon: Truck },
  ];

  const exportCSV = (filename, rows) => {
    if (!rows.length) {
      alert("No records available to export.");
      return;
    }

    const headers = Object.keys(rows[0]);
    const csv = [
      headers.join(","),
      ...rows.map((row) =>
        headers
          .map((header) =>
            `"${String(row[header] ?? "").replace(/"/g, '""')}"`
          )
          .join(",")
      ),
    ].join("\n");

    const blob = new Blob(["\uFEFF" + csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 500);
  };

  const exportOrders = () => {
    exportCSV(
      "packmate-orders-report.csv",
      report.orders.map((item) => ({
        OrderID: getValue(item, ["orderId", "id", "orderNumber"], ""),
        Customer: getValue(item, ["customer", "customerName", "name"], ""),
        Date: formatDate(getDate(item)),
        Amount: getAmount(item),
        PaymentStatus: getValue(item, ["paymentStatus"], ""),
        Status: getValue(item, ["status", "orderStatus"], ""),
      }))
    );
  };

  const exportInventory = () => {
    exportCSV(
      "packmate-inventory-report.csv",
      data.inventory.map((item) => ({
        Product: getValue(item, ["productName", "name", "title"], ""),
        SKU: getValue(item, ["sku", "productCode"], ""),
        Stock: getValue(item, ["stock", "quantity", "availableStock"], 0),
        MinimumStock: getValue(item, ["minStock", "minimumStock"], 0),
        Status: getValue(item, ["status"], ""),
      }))
    );
  };

  const exportCustomers = () => {
    exportCSV(
      "packmate-customers-report.csv",
      report.customers.map((item) => ({
        Customer: getValue(item, ["name", "customer", "fullName"], ""),
        Email: getValue(item, ["email"], ""),
        Phone: getValue(item, ["phone", "mobile"], ""),
        Status: getValue(item, ["status"], ""),
        Joined: formatDate(getDate(item)),
      }))
    );
  };

  const exportShipping = () => {
    exportCSV(
      "packmate-shipping-report.csv",
      report.shipping.map((item) => ({
        TrackingID: getValue(item, ["trackingId", "trackingNumber"], ""),
        OrderID: getValue(item, ["orderId"], ""),
        Customer: getValue(item, ["customer", "customerName"], ""),
        Courier: getValue(item, ["courier", "courierName"], ""),
        Status: getValue(item, ["status"], ""),
        Cost: getValue(item, ["cost", "shippingCost"], 0),
      }))
    );
  };

  const renderOverview = () => (
    <>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Orders"
          value={report.orders.length}
          subtitle="Orders in selected period"
          icon={ShoppingBag}
          color="#F0783C"
        />
        <StatCard
          title="Paid Revenue"
          value={formatCurrency(report.revenue)}
          subtitle="From paid orders only"
          icon={IndianRupee}
          color="#16A6A0"
        />
        <StatCard
          title="Customers"
          value={report.customers.length}
          subtitle="Customers in selected period"
          icon={Users}
          color="#6475E8"
        />
        <StatCard
          title="Products in Stock"
          value={report.inventoryQty}
          subtitle="Current inventory quantity"
          icon={Package}
          color="#D99A28"
        />
      </div>

      <div className="mt-5 grid grid-cols-1 gap-4 xl:grid-cols-2">
        <div className="rounded-xl border border-[#e5e9f0] bg-white p-4">
          <SectionTitle
            icon={ShoppingBag}
            title="Order Status Report"
            description="Order distribution for selected period"
          />

          {[
            ["Pending", report.pendingOrders.length, "#E6A23C"],
            ["Processing", report.processingOrders.length, "#4285E8"],
            ["Delivered", report.deliveredOrders.length, "#19A69E"],
            ["Cancelled", report.cancelledOrders.length, "#E35D68"],
          ].map(([label, value, color]) => {
            const total = report.orders.length || 1;
            const percentage = (value / total) * 100;

            return (
              <div key={label} className="mb-4 last:mb-0">
                <div className="mb-1.5 flex justify-between text-[12px]">
                  <span className="font-medium text-gray-600">{label}</span>
                  <span className="font-bold text-gray-800">{value}</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-gray-100">
                  <div
                    className="h-full rounded-full"
                    style={{ width: `${percentage}%`, backgroundColor: color }}
                  />
                </div>
              </div>
            );
          })}
        </div>

        <div className="rounded-xl border border-[#e5e9f0] bg-white p-4">
          <SectionTitle
            icon={Package}
            title="Inventory Summary"
            description="Current stock health"
          />

          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-lg bg-cyan-50 p-4">
              <p className="text-[11px] font-medium text-cyan-700">Total Products</p>
              <h3 className="mt-1 text-2xl font-bold text-cyan-800">
                {data.inventory.length}
              </h3>
            </div>
            <div className="rounded-lg bg-amber-50 p-4">
              <p className="text-[11px] font-medium text-amber-700">Low Stock</p>
              <h3 className="mt-1 text-2xl font-bold text-amber-800">
                {report.lowStock.length}
              </h3>
            </div>
            <div className="rounded-lg bg-red-50 p-4">
              <p className="text-[11px] font-medium text-red-700">Out of Stock</p>
              <h3 className="mt-1 text-2xl font-bold text-red-800">
                {report.outOfStock.length}
              </h3>
            </div>
            <div className="rounded-lg bg-blue-50 p-4">
              <p className="text-[11px] font-medium text-blue-700">Available Units</p>
              <h3 className="mt-1 text-2xl font-bold text-blue-800">
                {report.inventoryQty}
              </h3>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-5 rounded-xl border border-[#e5e9f0] bg-white p-4">
        <div className="mb-3 flex items-center justify-between gap-2">
          <SectionTitle
            icon={ClipboardList}
            title="Recent Orders"
            description="Latest orders in selected period"
          />
          <button
            onClick={exportOrders}
            className="flex items-center gap-1.5 rounded-lg border border-[#e5e9f0] px-3 py-2 text-[11px] font-semibold text-gray-600 hover:bg-gray-50"
          >
            <Download size={14} /> Export
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[650px] border-collapse text-left">
            <thead>
              <tr className="bg-[#edf0f3] text-[11px] text-gray-600">
                <th className="border border-[#dce1e8] px-3 py-3">Order ID</th>
                <th className="border border-[#dce1e8] px-3 py-3">Customer</th>
                <th className="border border-[#dce1e8] px-3 py-3">Date</th>
                <th className="border border-[#dce1e8] px-3 py-3">Amount</th>
                <th className="border border-[#dce1e8] px-3 py-3">Status</th>
              </tr>
            </thead>
            <tbody>
              {report.latestOrders.map((item, index) => (
                <tr key={item.id || item.orderId || index} className="text-[12px] hover:bg-[#f7f9fc]">
                  <td className="border border-[#e5e9f0] px-3 py-3 font-semibold text-gray-700">
                    {getValue(item, ["orderId", "id", "orderNumber"], "—")}
                  </td>
                  <td className="border border-[#e5e9f0] px-3 py-3 text-gray-600">
                    {getValue(item, ["customer", "customerName", "name"], "—")}
                  </td>
                  <td className="border border-[#e5e9f0] px-3 py-3 text-gray-500">
                    {formatDate(getDate(item))}
                  </td>
                  <td className="border border-[#e5e9f0] px-3 py-3 font-semibold text-gray-700">
                    {formatCurrency(getAmount(item))}
                  </td>
                  <td className="border border-[#e5e9f0] px-3 py-3">
                    <StatusBadge status={getValue(item, ["status", "orderStatus"], "Unknown")} />
                  </td>
                </tr>
              ))}
              {!report.latestOrders.length && (
                <tr>
                  <td colSpan="5" className="border border-[#e5e9f0] py-8 text-center text-[12px] text-gray-400">
                    No orders found for this period.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );

  const renderSales = () => (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
      <StatCard
        title="Paid Revenue"
        value={formatCurrency(report.revenue)}
        subtitle="Paid orders only"
        icon={IndianRupee}
        color="#16A6A0"
      />
      <StatCard
        title="Total Order Value"
        value={formatCurrency(report.orderValue)}
        subtitle="All orders in selected period"
        icon={TrendingUp}
        color="#F0783C"
      />
      <StatCard
        title="Paid Orders"
        value={report.paidOrders.length}
        subtitle="Orders marked as paid"
        icon={ShoppingBag}
        color="#6475E8"
      />
      <StatCard
        title="Average Order Value"
        value={formatCurrency(
          report.orders.length ? report.orderValue / report.orders.length : 0
        )}
        subtitle="Total order value ÷ orders"
        icon={BarChart3}
        color="#D99A28"
      />
      <div className="rounded-xl border border-[#e5e9f0] bg-white p-4 md:col-span-2">
        <SectionTitle
          icon={IndianRupee}
          title="Sales Information"
          description="Revenue calculation details"
        />
        <p className="text-[12px] leading-6 text-gray-500">
          Paid Revenue is calculated from orders whose payment status is marked
          as Paid, Completed or Successful. Total Order Value includes all
          orders in the selected date range. Profit is not calculated because
          product purchase cost and expense data are not yet connected.
        </p>
      </div>
    </div>
  );

  const renderOrders = () => (
    <div className="rounded-xl border border-[#e5e9f0] bg-white p-4">
      <div className="mb-4 flex items-center justify-between gap-2">
        <SectionTitle
          icon={ShoppingBag}
          title="Orders Report"
          description="Order status breakdown"
        />
        <button onClick={exportOrders} className="flex items-center gap-1.5 rounded-lg bg-[#F0783C] px-3 py-2 text-[11px] font-semibold text-white hover:bg-[#e5672c]">
          <Download size={14} /> Export CSV
        </button>
      </div>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {[
          ["Total Orders", report.orders.length, "#6475E8"],
          ["Pending", report.pendingOrders.length, "#D99A28"],
          ["Processing", report.processingOrders.length, "#4285E8"],
          ["Delivered", report.deliveredOrders.length, "#16A6A0"],
          ["Cancelled", report.cancelledOrders.length, "#E35D68"],
        ].map(([label, value, color]) => (
          <div key={label} className="rounded-lg border border-[#e5e9f0] p-3">
            <p className="text-[11px] text-gray-500">{label}</p>
            <p className="mt-1 text-xl font-bold" style={{ color }}>{value}</p>
          </div>
        ))}
      </div>

      <div className="mt-5 overflow-x-auto">
        <table className="w-full min-w-[650px] border-collapse text-left">
          <thead>
            <tr className="bg-[#edf0f3] text-[11px] text-gray-600">
              <th className="border border-[#dce1e8] px-3 py-3">Order ID</th>
              <th className="border border-[#dce1e8] px-3 py-3">Customer</th>
              <th className="border border-[#dce1e8] px-3 py-3">Date</th>
              <th className="border border-[#dce1e8] px-3 py-3">Amount</th>
              <th className="border border-[#dce1e8] px-3 py-3">Payment</th>
              <th className="border border-[#dce1e8] px-3 py-3">Status</th>
            </tr>
          </thead>
          <tbody>
            {report.orders.map((item, index) => (
              <tr key={item.id || item.orderId || index} className="text-[12px] hover:bg-[#f7f9fc]">
                <td className="border border-[#e5e9f0] px-3 py-3 font-semibold">
                  {getValue(item, ["orderId", "id", "orderNumber"], "—")}
                </td>
                <td className="border border-[#e5e9f0] px-3 py-3">
                  {getValue(item, ["customer", "customerName", "name"], "—")}
                </td>
                <td className="border border-[#e5e9f0] px-3 py-3">
                  {formatDate(getDate(item))}
                </td>
                <td className="border border-[#e5e9f0] px-3 py-3 font-semibold">
                  {formatCurrency(getAmount(item))}
                </td>
                <td className="border border-[#e5e9f0] px-3 py-3">
                  <StatusBadge status={getValue(item, ["paymentStatus"], "Unknown")} />
                </td>
                <td className="border border-[#e5e9f0] px-3 py-3">
                  <StatusBadge status={getValue(item, ["status", "orderStatus"], "Unknown")} />
                </td>
              </tr>
            ))}
            {!report.orders.length && (
              <tr>
                <td colSpan="6" className="border border-[#e5e9f0] py-8 text-center text-[12px] text-gray-400">
                  No orders found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );

  const renderInventory = () => (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <StatCard title="Total Products" value={data.inventory.length} subtitle="Inventory records" icon={Package} color="#6475E8" />
        <StatCard title="Low Stock" value={report.lowStock.length} subtitle="At or below minimum stock" icon={TrendingUp} color="#D99A28" />
        <StatCard title="Out of Stock" value={report.outOfStock.length} subtitle="Zero available quantity" icon={ClipboardList} color="#E35D68" />
      </div>

      <div className="rounded-xl border border-[#e5e9f0] bg-white p-4">
        <div className="mb-4 flex items-center justify-between gap-2">
          <SectionTitle icon={Package} title="Inventory Report" description="Current product stock levels" />
          <button onClick={exportInventory} className="flex items-center gap-1.5 rounded-lg bg-[#F0783C] px-3 py-2 text-[11px] font-semibold text-white">
            <Download size={14} /> Export CSV
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[600px] border-collapse text-left">
            <thead>
              <tr className="bg-[#edf0f3] text-[11px] text-gray-600">
                <th className="border border-[#dce1e8] px-3 py-3">Product</th>
                <th className="border border-[#dce1e8] px-3 py-3">SKU</th>
                <th className="border border-[#dce1e8] px-3 py-3">Available Stock</th>
                <th className="border border-[#dce1e8] px-3 py-3">Minimum Stock</th>
                <th className="border border-[#dce1e8] px-3 py-3">Status</th>
              </tr>
            </thead>
            <tbody>
              {data.inventory.map((item, index) => {
                const stock = Number(getValue(item, ["stock", "quantity", "availableStock"], 0)) || 0;
                const minimum = Number(getValue(item, ["minStock", "minimumStock"], 0)) || 0;
                const status = stock <= 0 ? "Out of Stock" : stock <= minimum ? "Low Stock" : "In Stock";

                return (
                  <tr key={item.id || index} className="text-[12px] hover:bg-[#f7f9fc]">
                    <td className="border border-[#e5e9f0] px-3 py-3 font-semibold text-gray-700">
                      {getValue(item, ["productName", "name", "title"], "—")}
                    </td>
                    <td className="border border-[#e5e9f0] px-3 py-3 text-gray-500">
                      {getValue(item, ["sku", "productCode"], "—")}
                    </td>
                    <td className="border border-[#e5e9f0] px-3 py-3 font-semibold">{stock}</td>
                    <td className="border border-[#e5e9f0] px-3 py-3">{minimum}</td>
                    <td className="border border-[#e5e9f0] px-3 py-3">
                      <StatusBadge status={status} />
                    </td>
                  </tr>
                );
              })}
              {!data.inventory.length && (
                <tr>
                  <td colSpan="5" className="border border-[#e5e9f0] py-8 text-center text-[12px] text-gray-400">
                    No inventory records found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  const renderCustomers = () => (
    <div className="rounded-xl border border-[#e5e9f0] bg-white p-4">
      <div className="mb-4 flex items-center justify-between gap-2">
        <SectionTitle icon={Users} title="Customer Report" description="Customer records in selected period" />
        <button onClick={exportCustomers} className="flex items-center gap-1.5 rounded-lg bg-[#F0783C] px-3 py-2 text-[11px] font-semibold text-white">
          <Download size={14} /> Export CSV
        </button>
      </div>
      <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <StatCard title="Customers" value={report.customers.length} subtitle="Selected period" icon={Users} color="#6475E8" />
        <StatCard title="Active Customers" value={report.customers.filter((item) => normalize(item.status) === "active").length} subtitle="Marked active" icon={TrendingUp} color="#16A6A0" />
        <StatCard title="New Customers" value={report.customers.length} subtitle="Customer records in range" icon={Star} color="#D99A28" />
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[600px] border-collapse text-left">
          <thead>
            <tr className="bg-[#edf0f3] text-[11px] text-gray-600">
              <th className="border border-[#dce1e8] px-3 py-3">Customer</th>
              <th className="border border-[#dce1e8] px-3 py-3">Email</th>
              <th className="border border-[#dce1e8] px-3 py-3">Phone</th>
              <th className="border border-[#dce1e8] px-3 py-3">Joined</th>
              <th className="border border-[#dce1e8] px-3 py-3">Status</th>
            </tr>
          </thead>
          <tbody>
            {report.customers.map((item, index) => (
              <tr key={item.id || index} className="text-[12px] hover:bg-[#f7f9fc]">
                <td className="border border-[#e5e9f0] px-3 py-3 font-semibold">
                  {getValue(item, ["name", "customer", "fullName"], "—")}
                </td>
                <td className="border border-[#e5e9f0] px-3 py-3">{getValue(item, ["email"], "—")}</td>
                <td className="border border-[#e5e9f0] px-3 py-3">{getValue(item, ["phone", "mobile"], "—")}</td>
                <td className="border border-[#e5e9f0] px-3 py-3">{formatDate(getDate(item))}</td>
                <td className="border border-[#e5e9f0] px-3 py-3"><StatusBadge status={item.status} /></td>
              </tr>
            ))}
            {!report.customers.length && (
              <tr><td colSpan="5" className="border border-[#e5e9f0] py-8 text-center text-[12px] text-gray-400">No customer records found.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );

  const renderShipping = () => (
    <div className="rounded-xl border border-[#e5e9f0] bg-white p-4">
      <div className="mb-4 flex items-center justify-between gap-2">
        <SectionTitle icon={Truck} title="Shipping Report" description="Shipment status and delivery overview" />
        <button onClick={exportShipping} className="flex items-center gap-1.5 rounded-lg bg-[#F0783C] px-3 py-2 text-[11px] font-semibold text-white">
          <Download size={14} /> Export CSV
        </button>
      </div>
      <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <StatCard title="Total Shipments" value={report.shipping.length} subtitle="Selected period" icon={Truck} color="#6475E8" />
        <StatCard title="In Transit" value={report.transitShipping.length} subtitle="Currently moving" icon={TrendingUp} color="#4285E8" />
        <StatCard title="Delivered" value={report.deliveredShipping.length} subtitle="Successfully delivered" icon={Package} color="#16A6A0" />
      </div>
      <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="rounded-lg bg-amber-50 p-3">
          <p className="text-[11px] text-amber-700">Pending Shipments</p>
          <p className="mt-1 text-xl font-bold text-amber-800">{report.pendingShipping.length}</p>
        </div>
        <div className="rounded-lg bg-cyan-50 p-3">
          <p className="text-[11px] text-cyan-700">Delivered Shipments</p>
          <p className="mt-1 text-xl font-bold text-cyan-800">{report.deliveredShipping.length}</p>
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[600px] border-collapse text-left">
          <thead>
            <tr className="bg-[#edf0f3] text-[11px] text-gray-600">
              <th className="border border-[#dce1e8] px-3 py-3">Tracking ID</th>
              <th className="border border-[#dce1e8] px-3 py-3">Order ID</th>
              <th className="border border-[#dce1e8] px-3 py-3">Customer</th>
              <th className="border border-[#dce1e8] px-3 py-3">Courier</th>
              <th className="border border-[#dce1e8] px-3 py-3">Status</th>
            </tr>
          </thead>
          <tbody>
            {report.shipping.map((item, index) => (
              <tr key={item.id || index} className="text-[12px] hover:bg-[#f7f9fc]">
                <td className="border border-[#e5e9f0] px-3 py-3 font-semibold">{getValue(item, ["trackingId", "trackingNumber"], "—")}</td>
                <td className="border border-[#e5e9f0] px-3 py-3">{getValue(item, ["orderId"], "—")}</td>
                <td className="border border-[#e5e9f0] px-3 py-3">{getValue(item, ["customer", "customerName"], "—")}</td>
                <td className="border border-[#e5e9f0] px-3 py-3">{getValue(item, ["courier", "courierName"], "—")}</td>
                <td className="border border-[#e5e9f0] px-3 py-3"><StatusBadge status={item.status} /></td>
              </tr>
            ))}
            {!report.shipping.length && (
              <tr><td colSpan="5" className="border border-[#e5e9f0] py-8 text-center text-[12px] text-gray-400">No shipment records found.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#f5f7fb] ">
      <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <div className="rounded-lg bg-orange-100 p-2 text-[#F0783C]">
              <BarChart3 size={21} />
            </div>
            <h1 className="text-[22px] font-bold text-gray-800">Reports Management</h1>
          </div>
          <p className="mt-1 text-[12px] text-gray-500">
            Track sales, orders, customers, inventory and shipping performance.
          </p>
        </div>

        <button
          onClick={() => setRefreshKey((prev) => prev + 1)}
          className="flex items-center justify-center gap-2 rounded-lg border border-[#e1e5ec] bg-white px-4 py-2.5 text-[12px] font-semibold text-gray-600 shadow-sm hover:bg-gray-50"
        >
          <RefreshCw size={15} /> Refresh Reports
        </button>
      </div>

      <div className="mb-5 rounded-xl border border-[#e5e9f0] bg-white p-4 shadow-sm">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <label className="mb-1.5 block text-[11px] font-semibold text-gray-500">
              Report Period
            </label>
            <div className="flex flex-wrap gap-2">
              {[
                ["today", "Today"],
                ["week", "Last 7 Days"],
                ["month", "Last 30 Days"],
                ["year", "Last 1 Year"],
                ["all", "All Time"],
                ["custom", "Custom"],
              ].map(([value, label]) => (
                <button
                  key={value}
                  onClick={() => setRangeType(value)}
                  className={`rounded-lg border px-3 py-2 text-[11px] font-semibold transition ${
                    rangeType === value
                      ? "border-[#F0783C] bg-orange-50 text-[#E96B31]"
                      : "border-[#e2e6ed] text-gray-500 hover:bg-gray-50"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {rangeType === "custom" && (
            <div className="flex flex-wrap gap-2">
              <div>
                <label className="mb-1 block text-[10px] text-gray-500">From</label>
                <input
                  type="date"
                  value={customStart}
                  onChange={(e) => setCustomStart(e.target.value)}
                  className="rounded-lg border border-[#e1e5ec] px-3 py-2 text-[11px] outline-none focus:border-[#F0783C]"
                />
              </div>
              <div>
                <label className="mb-1 block text-[10px] text-gray-500">To</label>
                <input
                  type="date"
                  value={customEnd}
                  onChange={(e) => setCustomEnd(e.target.value)}
                  className="rounded-lg border border-[#e1e5ec] px-3 py-2 text-[11px] outline-none focus:border-[#F0783C]"
                />
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="mb-5 flex gap-2 overflow-x-auto pb-1">
        {tabs.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setActiveTab(id)}
            className={`flex shrink-0 items-center gap-2 rounded-lg border px-4 py-2.5 text-[12px] font-semibold transition ${
              activeTab === id
                ? "border-[#F0783C] bg-[#F0783C] text-white shadow-sm"
                : "border-[#e2e6ed] bg-white text-gray-600 hover:bg-gray-50"
            }`}
          >
            <Icon size={15} />
            {label}
          </button>
        ))}
      </div>

      {activeTab === "overview" && renderOverview()}
      {activeTab === "sales" && renderSales()}
      {activeTab === "orders" && renderOrders()}
      {activeTab === "inventory" && renderInventory()}
      {activeTab === "customers" && renderCustomers()}
      {activeTab === "shipping" && renderShipping()}

      <div className="mt-5 rounded-lg border border-blue-100 bg-blue-50 p-3 text-[11px] leading-5 text-blue-700">
        <strong>Report note:</strong> Reports are calculated from the records currently saved in this browser's localStorage. Paid revenue uses payment status, while profit is not shown because purchase-cost and expense data are not connected yet.
      </div>
    </div>
  );
}
