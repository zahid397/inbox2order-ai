import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { supabase, type Order } from "../lib/supabase";
import {
  ClipboardList,
  Clock,
  CheckCircle2,
  DollarSign,
  ShoppingBag,
  ArrowRight,
} from "lucide-react";
import { format, parseISO, subDays } from "date-fns";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import {
  SkeletonMetricCard,
  SkeletonBlock,
  SkeletonTableRow,
} from "../components/Skeleton";

interface Metrics {
  totalOrders: number;
  totalRevenue: number;
  pendingOrders: number;
  completedToday: number;
}

const statusColors: Record<string, string> = {
  pending: "bg-amber-100 text-amber-800",
  confirmed: "bg-blue-100 text-blue-800",
  processing: "bg-purple-100 text-purple-800",
  shipped: "bg-indigo-100 text-indigo-800",
  delivered: "bg-emerald-100 text-emerald-800",
  cancelled: "bg-red-100 text-red-800",
  draft: "bg-gray-100 text-gray-600",
};

export default function Dashboard() {
  const [metrics, setMetrics] = useState<Metrics>({
    totalOrders: 0,
    totalRevenue: 0,
    pendingOrders: 0,
    completedToday: 0,
  });
  const [recentOrders, setRecentOrders] = useState<Order[]>([]);
  const [chartData, setChartData] = useState<{ date: string; revenue: number; orders: number }[]>([]);
  const [loading, setLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      const { data: orders } = await supabase
        .from("orders")
        .select("*")
        .order("created_at", { ascending: false });

      if (orders) {
        const totalOrders = orders.length;
        const totalRevenue = orders.reduce(
          (sum, o) => sum + (Number(o.total_amount) || 0),
          0
        );
        const pendingOrders = orders.filter(
          (o) => o.status === "pending"
        ).length;
        const today = new Date().toISOString().split("T")[0];
        const completedToday = orders.filter(
          (o) =>
            (o.status === "delivered" || o.status === "shipped") &&
            o.updated_at.startsWith(today)
        ).length;

        setMetrics({ totalOrders, totalRevenue, pendingOrders, completedToday });
        setRecentOrders(orders.slice(0, 5));

        // Build chart data: last 14 days
        const days: { date: string; revenue: number; orders: number }[] = [];
        for (let i = 13; i >= 0; i--) {
          const day = subDays(new Date(), i).toISOString().split("T")[0];
          const dayOrders = orders.filter(
            (o) => o.created_at.startsWith(day)
          );
          days.push({
            date: format(subDays(new Date(), i), "MMM d"),
            revenue: dayOrders.reduce((s, o) => s + (Number(o.total_amount) || 0), 0),
            orders: dayOrders.length,
          });
        }
        setChartData(days);
        setLastUpdated(new Date());
      }
      setLoading(false);
    };
    fetchData();
  }, []);

  const metricCards = [
    {
      label: "Total Orders",
      value: metrics.totalOrders,
      icon: ClipboardList,
      color: "text-primary",
      bg: "bg-primary/10",
    },
    {
      label: "Total Revenue",
      value: `$${metrics.totalRevenue.toLocaleString("en-US", { minimumFractionDigits: 2 })}`,
      icon: DollarSign,
      color: "text-accent",
      bg: "bg-accent/10",
    },
    {
      label: "Pending Orders",
      value: metrics.pendingOrders,
      icon: Clock,
      color: "text-amber-500",
      bg: "bg-amber-50",
    },
    {
      label: "Completed Today",
      value: metrics.completedToday,
      icon: CheckCircle2,
      color: "text-emerald-500",
      bg: "bg-emerald-50",
    },
  ];

  return (
    <div className="space-y-8">
      {/* Page header */}
      <div>
        <h2 className="font-heading text-2xl font-bold text-foreground">
          Dashboard
        </h2>
        <div className="flex items-center gap-2 mt-1">
          <p className="text-sm text-foreground/60">
            Overview of your order operations
          </p>
          {lastUpdated && !loading && (
            <span className="text-xs text-foreground/40">
              · Updated {format(lastUpdated, "h:mm a")}
            </span>
          )}
        </div>
      </div>

      {/* Metric cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {loading
          ? Array.from({ length: 4 }).map((_, i) => (
              <SkeletonMetricCard key={i} />
            ))
          : metricCards.map(({ label, value, icon: Icon, color, bg }) => (
              <div
                key={label}
                className="rounded-xl border border-border bg-white p-6 shadow-sm hover:shadow-md transition-shadow cursor-pointer"
              >
                <div className="flex items-center gap-4">
                  <div
                    className={`flex h-10 w-10 items-center justify-center rounded-lg ${bg}`}
                  >
                    <Icon className={`h-5 w-5 ${color}`} />
                  </div>
                  <div>
                    <p className="text-sm text-foreground/60">{label}</p>
                    <p className="font-heading text-xl font-semibold text-foreground">
                      {value}
                    </p>
                  </div>
                </div>
              </div>
            ))}
      </div>

      {/* Revenue chart */}
      <div className="rounded-xl border border-border bg-white shadow-sm p-6">
        <h3 className="font-heading text-lg font-semibold text-foreground mb-1">
          Revenue Trend
        </h3>
        <p className="text-sm text-foreground/60 mb-4">Last 14 days</p>
        {loading ? (
          <SkeletonBlock className="h-[250px] w-full" />
        ) : (
          <div className="h-[250px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="oklch(0.5854 0.2041 277.12)" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="oklch(0.5854 0.2041 277.12)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="oklch(0.9299 0.0334 272.79)" strokeDasharray="5 5" vertical={false} />
                <XAxis
                  dataKey="date"
                  tick={{ fontSize: 12, fill: "oklch(0.2573 0.0861 281.29 / 0.5)" }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fontSize: 12, fill: "oklch(0.2573 0.0861 281.29 / 0.5)" }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => `$${v}`}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: "12px",
                    border: "1px solid oklch(0.9299 0.0334 272.79)",
                    boxShadow: "0 4px 6px rgba(0,0,0,0.1)",
                    fontSize: "13px",
                  }}
                  formatter={(value: any) => [`$${Number(value).toFixed(2)}`, "Revenue"]}
                />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  stroke="oklch(0.5854 0.2041 277.12)"
                  strokeWidth={2}
                  fill="url(#revenueGradient)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* Recent orders */}
      <div className="rounded-xl border border-border bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-border px-6 py-4">
          <h3 className="font-heading text-lg font-semibold text-foreground">
            Recent Orders
          </h3>
          <Link
            to="/orders"
            className="flex items-center gap-1 text-sm font-medium text-primary hover:text-primary/80 transition-colors"
          >
            View all <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {loading ? (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border text-left text-xs font-medium text-foreground/50 uppercase tracking-wider">
                  <th className="px-6 py-3">Customer</th>
                  <th className="px-6 py-3">Items</th>
                  <th className="px-6 py-3">Total</th>
                  <th className="px-6 py-3">Status</th>
                  <th className="px-6 py-3">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {Array.from({ length: 5 }).map((_, i) => (
                  <SkeletonTableRow key={i} cols={5} />
                ))}
              </tbody>
            </table>
          </div>
        ) : recentOrders.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <ShoppingBag className="h-12 w-12 text-foreground/20 mb-3" />
            <p className="text-foreground/60 font-medium">No orders yet</p>
            <p className="text-sm text-foreground/40 mt-1">
              Create your first order to get started
            </p>
            <Link
              to="/orders/new"
              className="mt-4 inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-on-primary hover:bg-primary/90 cursor-pointer"
            >
              <PlusIcon /> New Order
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border text-left text-xs font-medium text-foreground/50 uppercase tracking-wider">
                  <th className="px-6 py-3">Customer</th>
                  <th className="px-6 py-3">Items</th>
                  <th className="px-6 py-3">Total</th>
                  <th className="px-6 py-3">Status</th>
                  <th className="px-6 py-3">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {recentOrders.map((order, idx) => (
                  <tr
                    key={order.id}
                    className={`hover:bg-muted/50 transition-colors cursor-pointer ${
                      idx % 2 === 0 ? "bg-white" : "bg-muted/20"
                    }`}
                  >
                    <td className="px-6 py-4 text-sm font-medium text-foreground">
                      <Link
                        to={`/orders/${order.id}`}
                        className="hover:text-primary"
                      >
                        {order.customer_name}
                      </Link>
                    </td>
                    <td className="px-6 py-4 text-sm text-foreground/60">
                      {order.items?.length ?? 0} item(s)
                    </td>
                    <td className="px-6 py-4 text-sm font-medium text-foreground">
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
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

function PlusIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
      <path d="M8 3v10M3 8h10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}
