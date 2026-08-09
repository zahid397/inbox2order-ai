import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { supabase, type Order, type OrderStatus } from "../lib/supabase";
import {
  ArrowLeft,
  Mail,
  Phone,
  MapPin,
  CreditCard,
  FileText,
  MessageSquare,
  Loader2,
  Trash2,
} from "lucide-react";
import { format, parseISO } from "date-fns";
import { toast } from "react-hot-toast";
import ConfirmModal from "../components/ConfirmModal";

const statusOptions: OrderStatus[] = [
  "draft",
  "pending",
  "confirmed",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
];

export default function OrderDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const fetchOrder = async () => {
      const { data } = await supabase
        .from("orders")
        .select("*")
        .eq("id", id!)
        .single();

      setOrder(data);
      setLoading(false);
    };
    if (id) fetchOrder();
  }, [id]);

  const updateStatus = async (status: OrderStatus) => {
    if (!order) return;
    setUpdating(true);
    const { error: dbError } = await supabase
      .from("orders")
      .update({ status })
      .eq("id", order.id);

    if (dbError) {
      toast.error("Couldn't update status. Please try again.");
    } else {
      setOrder({ ...order, status });
      toast.success(`Order status changed to ${status}`);
    }
    setUpdating(false);
  };

  const handleDelete = async () => {
    if (!order) return;
    setDeleting(true);
    const { error: dbError } = await supabase
      .from("orders")
      .delete()
      .eq("id", order.id);

    if (dbError) {
      toast.error("Couldn't delete the order. Please try again.");
      setDeleting(false);
    } else {
      toast.success("Order deleted");
      navigate("/orders");
    }
    setDeleting(false);
    setShowDeleteModal(false);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary/30 border-t-primary" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="text-center py-20">
        <p className="text-foreground/60 font-medium">Order not found</p>
        <Link to="/orders" className="text-sm text-primary mt-2 inline-block">
          ← Back to orders
        </Link>
      </div>
    );
  }

  const total = order.items.reduce(
    (sum, item) => sum + item.quantity * item.unit_price,
    0
  );

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      {/* Back + header */}
      <div className="flex items-center justify-between">
        <Link
          to="/orders"
          className="inline-flex items-center gap-1.5 text-sm text-foreground/60 hover:text-foreground transition-colors"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Orders
        </Link>
        <button
          onClick={() => setShowDeleteModal(true)}
          disabled={deleting}
          className="inline-flex items-center gap-1.5 text-sm text-destructive hover:text-destructive/80 disabled:opacity-50 cursor-pointer"
        >
          <Trash2 className="h-4 w-4" /> Delete
        </button>
      </div>

      {/* Order header card */}
      <div className="rounded-xl border border-border bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs text-foreground/50 font-mono">
              #{order.id.slice(0, 8)}
            </p>
            <h2 className="font-heading text-xl font-bold text-foreground mt-1">
              {order.customer_name}
            </h2>
            <p className="text-sm text-foreground/50 mt-1">
              {format(parseISO(order.created_at), "MMMM d, yyyy 'at' h:mm a")}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <select
              value={order.status}
              onChange={(e) => updateStatus(e.target.value as OrderStatus)}
              disabled={updating}
              className="rounded-lg border border-border bg-white px-3 py-2 text-sm font-medium text-foreground focus:outline-none focus:ring-2 focus:ring-ring/20 focus:border-primary disabled:opacity-50 cursor-pointer"
            >
              {statusOptions.map((s) => (
                <option key={s} value={s}>
                  {s.charAt(0).toUpperCase() + s.slice(1)}
                </option>
              ))}
            </select>
            {updating && <Loader2 className="h-4 w-4 animate-spin text-foreground/40" />}
          </div>
        </div>
      </div>

      {/* Items */}
      <div className="rounded-xl border border-border bg-white shadow-sm">
        <div className="border-b border-border px-6 py-4">
          <h3 className="font-heading font-semibold text-foreground">Items</h3>
        </div>
        <div className="divide-y divide-border">
          {order.items.map((item, i) => (
            <div key={i} className="flex items-center justify-between px-6 py-4">
              <div>
                <p className="text-sm font-medium text-foreground">{item.name}</p>
                {item.variant && (
                  <p className="text-xs text-foreground/50">{item.variant}</p>
                )}
                <p className="text-xs text-foreground/50 mt-0.5">x{item.quantity}</p>
              </div>
              <p className="text-sm font-medium text-foreground">
                ${(item.quantity * item.unit_price).toFixed(2)}
              </p>
            </div>
          ))}
          <div className="flex items-center justify-between px-6 py-4 bg-muted/30">
            <p className="text-sm font-semibold text-foreground">Total</p>
            <p className="text-sm font-semibold text-foreground">
              ${total.toFixed(2)}
            </p>
          </div>
        </div>
      </div>

      {/* Details grid */}
      <div className="grid gap-6 sm:grid-cols-2">
        {/* Customer */}
        <div className="rounded-xl border border-border bg-white p-6 shadow-sm">
          <h4 className="text-xs font-semibold uppercase tracking-wider text-foreground/50 mb-3">
            Customer
          </h4>
          <div className="space-y-2">
            <p className="text-sm font-medium text-foreground">{order.customer_name}</p>
            {order.customer_email && (
              <p className="text-sm text-foreground/60 flex items-center gap-1.5">
                <Mail className="h-3.5 w-3.5" /> {order.customer_email}
              </p>
            )}
            {order.customer_phone && (
              <p className="text-sm text-foreground/60 flex items-center gap-1.5">
                <Phone className="h-3.5 w-3.5" /> {order.customer_phone}
              </p>
            )}
          </div>
        </div>

        {/* Shipping */}
        <div className="rounded-xl border border-border bg-white p-6 shadow-sm">
          <h4 className="text-xs font-semibold uppercase tracking-wider text-foreground/50 mb-3">
            Shipping
          </h4>
          {order.shipping_address &&
          (order.shipping_address.street || order.shipping_address.city) ? (
            <div className="flex items-start gap-2">
              <MapPin className="h-4 w-4 text-foreground/40 mt-0.5 shrink-0" />
              <p className="text-sm text-foreground/70">
                {[
                  order.shipping_address.street,
                  order.shipping_address.city,
                  order.shipping_address.state,
                  order.shipping_address.zip,
                  order.shipping_address.country,
                ]
                  .filter(Boolean)
                  .join(", ")}
              </p>
            </div>
          ) : (
            <p className="text-sm text-foreground/40 italic">No shipping address</p>
          )}
        </div>

        {/* Payment */}
        <div className="rounded-xl border border-border bg-white p-6 shadow-sm">
          <h4 className="text-xs font-semibold uppercase tracking-wider text-foreground/50 mb-3">
            Payment
          </h4>
          {order.payment_method ? (
            <p className="text-sm text-foreground/70 capitalize flex items-center gap-2">
              <CreditCard className="h-4 w-4 text-foreground/40" />
              {order.payment_method.replace(/_/g, " ")}
            </p>
          ) : (
            <p className="text-sm text-foreground/40 italic">Not specified</p>
          )}
        </div>

        {/* Notes */}
        <div className="rounded-xl border border-border bg-white p-6 shadow-sm">
          <h4 className="text-xs font-semibold uppercase tracking-wider text-foreground/50 mb-3">
            Notes
          </h4>
          {order.special_instructions ? (
            <p className="text-sm text-foreground/70 flex items-start gap-2">
              <FileText className="h-4 w-4 text-foreground/40 mt-0.5 shrink-0" />
              {order.special_instructions}
            </p>
          ) : (
            <p className="text-sm text-foreground/40 italic">No special instructions</p>
          )}
        </div>
      </div>

      {/* Source message */}
      {order.source_message && (
        <div className="rounded-xl border border-border bg-white p-6 shadow-sm">
          <h4 className="text-xs font-semibold uppercase tracking-wider text-foreground/50 mb-3 flex items-center gap-2">
            <MessageSquare className="h-3.5 w-3.5" /> Original Message
          </h4>
          <p className="text-sm text-foreground/70 whitespace-pre-wrap leading-relaxed">
            {order.source_message}
          </p>
        </div>
      )}

      {/* Confirm delete modal */}
      <ConfirmModal
        open={showDeleteModal}
        title="Delete Order"
        message="Are you sure you want to delete this order? This action can't be undone."
        confirmLabel={deleting ? "Deleting…" : "Delete Order"}
        destructive
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setShowDeleteModal(false)}
      />
    </div>
  );
}
