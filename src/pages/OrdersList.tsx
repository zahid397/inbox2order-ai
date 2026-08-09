import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { supabase, type Order } from "../lib/supabase";
import { Search, Filter, ShoppingBag, Plus } from "lucide-react";
import { format, parseISO } from "date-fns";
import { SkeletonTable } from "../components/Skeleton";
import Pagination from "../components/Pagination";

const PAGE_SIZE = 10;

const statusColors: Record<string, string> = {
  pending: "bg-amber-100 text-amber-800",
  confirmed: "bg-blue-100 text-blue-800",
  processing: "bg-purple-100 text-purple-800",
  shipped: "bg-indigo-100 text-indigo-800",
  delivered: "bg-emerald-100 text-emerald-800",
  cancelled: "bg-red-100 text-red-800",
  draft: "bg-gray-100 text-gray-600",
};

export default function OrdersList() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [page, setPage] = useState(1);

  useEffect(() => {
    const fetchOrders = async () => {
      setLoading(true);
      let query = supabase
        .from("orders")
        .select("*")
        .order("created_at", { ascending: false });

      if (statusFilter !== "all") {
        query = query.eq("status", statusFilter);
      }

      const { data } = await query;
      setOrders(data || []);
      setPage(1);
      setLoading(false);
    };
    fetchOrders();
  }, [statusFilter]);

  const filtered = search.trim()
    ? orders.filter(
        (o) =>
          o.customer_name.toLowerCase().includes(search.toLowerCase()) ||
          (o.customer_email || "").toLowerCase().includes(search.toLowerCase()) ||
          (o.customer_phone || "").toLowerCase().includes(search.toLowerCase())
      )
    : orders;

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const start = (safePage - 1) * PAGE_SIZE;
  const paginated = filtered.slice(start, start + PAGE_SIZE);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-heading text-2xl font-bold text-foreground">
            Orders
          </h2>
          <p className="mt-1 text-sm text-foreground/60">
            {orders.length} order{orders.length !== 1 ? "s" : ""} total
          </p>
        </div>
        <Link
          to="/orders/new"
          className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-on-primary hover:bg-primary/90 cursor-pointer"
        >
          <Plus className="h-4 w-4" /> New Order
        </Link>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-foreground/40" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search by customer name, email, or phone…"
            className="w-full rounded-lg border border-border bg-white pl-10 pr-4 py-2.5 text-sm text-foreground placeholder:text-foreground/40 focus:outline-none focus:ring-2 focus:ring-ring/20 focus:border-primary"
          />
        </div>
        <div className="relative">
          <Filter className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-foreground/40" />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="appearance-none rounded-lg border border-border bg-white pl-10 pr-8 py-2.5 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring/20 focus:border-primary cursor-pointer"
          >
            <option value="all">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="confirmed">Confirmed</option>
            <option value="processing">Processing</option>
            <option value="shipped">Shipped</option>
            <option value="delivered">Delivered</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>
      </div>

      {/* Table */}
      {loading ? (
        <SkeletonTable rows={8} cols={6} />
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-border bg-white py-20 text-center">
          <ShoppingBag className="h-12 w-12 text-foreground/20 mb-3" />
          {orders.length === 0 ? (
            <>
              <p className="text-foreground/60 font-medium">No orders yet</p>
              <p className="text-sm text-foreground/40 mt-1">
                Create your first order to see it here
              </p>
              <Link
                to="/orders/new"
                className="mt-4 inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-on-primary hover:bg-primary/90 cursor-pointer"
              >
                <Plus className="h-4 w-4" /> New Order
              </Link>
            </>
          ) : (
            <>
              <p className="text-foreground/60 font-medium">No matching orders</p>
              <p className="text-sm text-foreground/40 mt-1">
                Try a different search or clear the filter
              </p>
            </>
          )}
        </div>
      ) : (
        <div className="rounded-xl border border-border bg-white shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border text-left text-xs font-medium text-foreground/50 uppercase tracking-wider sticky top-0 bg-white z-10">
                  <th className="px-6 py-3">Order</th>
                  <th className="px-6 py-3">Customer</th>
                  <th className="px-6 py-3">Items</th>
                  <th className="px-6 py-3">Total</th>
                  <th className="px-6 py-3">Status</th>
                  <th className="px-6 py-3">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {paginated.map((order, idx) => {
                  const shortId = order.id.slice(0, 8);
                  return (
                    <tr
                      key={order.id}
                      className={`hover:bg-muted/50 transition-colors cursor-pointer ${
                        idx % 2 === 0 ? "bg-white" : "bg-muted/20"
                      }`}
                    >
                      <td className="px-6 py-4">
                        <Link
                          to={`/orders/${order.id}`}
                          className="text-sm font-mono text-primary hover:underline"
                        >
                          #{shortId}
                        </Link>
                      </td>
                      <td className="px-6 py-4 text-sm font-medium text-foreground">
                        {order.customer_name}
                      </td>
                      <td className="px-6 py-4 text-sm text-foreground/60">
                        {order.items?.length ?? 0}
                      </td>
                      <td className="px-6 py-4 text-sm font-medium text-foreground text-right tabular-nums">
                        ${Number(order.total_amount || 0).toFixed(2)}
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${
                            statusColors[order.status] || statusColors.draft
                          }`}
                        >
                          {order.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm text-foreground/50">
                        {format(parseISO(order.created_at), "MMM d, yyyy")}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div className="border-t border-border px-6 py-3">
            <Pagination
              currentPage={safePage}
              totalPages={totalPages}
              onPageChange={setPage}
              totalItems={filtered.length}
              pageSize={PAGE_SIZE}
            />
          </div>
        </div>
      )}
    </div>
  );
}
