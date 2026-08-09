import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase, type OrderItem, type ShippingAddress } from "../lib/supabase";
import { Sparkles, Plus, Trash2, Loader2, User, Mail, Phone, MapPin, CreditCard, FileText, Package } from "lucide-react";
import { toast } from "react-hot-toast";

type Step = "input" | "review";

interface ExtractedOrder {
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  items: OrderItem[];
  shipping_address: ShippingAddress;
  payment_method: string;
  special_instructions: string;
}

export default function NewOrder() {
  const navigate = useNavigate();
  const [step, setStep] = useState<Step>("input");
  const [message, setMessage] = useState("");
  const [extracting, setExtracting] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [extracted, setExtracted] = useState<ExtractedOrder | null>(null);

  // Manual form state
  const [manualMode, setManualMode] = useState(false);
  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [items, setItems] = useState<OrderItem[]>([
    { name: "", quantity: 1, unit_price: 0 },
  ]);
  const [shippingStreet, setShippingStreet] = useState("");
  const [shippingCity, setShippingCity] = useState("");
  const [shippingState, setShippingState] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("");
  const [instructions, setInstructions] = useState("");

  const handleExtract = async () => {
    if (!message.trim()) return;
    setError("");
    setExtracting(true);

    try {
      const { data: { session } } = await supabase.auth.getSession();
      const token = session?.access_token;

      const res = await fetch(
        "https://yfmazhgerunejcqhidjf.supabase.co/functions/v1/extract-order",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ message: message.trim() }),
        }
      );

      if (!res.ok) {
        const err = await res.text();
        throw new Error(err || "Extraction failed");
      }

      const data: ExtractedOrder = await res.json();
      setExtracted(data);
      setStep("review");
      toast.success("Order details extracted! Please review before saving.");
    } catch (err: any) {
      setError(
        err.message?.includes("Failed to send")
          ? "Couldn't connect to the AI service. Please try manual entry instead."
          : "We hit a snag while reading your message. Want to try manual entry instead?"
      );
    } finally {
      setExtracting(false);
    }
  };

  const buildManualOrder = (): ExtractedOrder => ({
    customer_name: customerName,
    customer_email: customerEmail,
    customer_phone: customerPhone,
    items: items.filter((i) => i.name.trim()),
    shipping_address: {
      street: shippingStreet,
      city: shippingCity,
      state: shippingState,
    },
    payment_method: paymentMethod,
    special_instructions: instructions,
  });

  const handleManualReview = () => {
    const order = buildManualOrder();
    if (!order.customer_name || order.items.length === 0) {
      setError("Customer name and at least one item are required.");
      return;
    }
    setExtracted(order);
    setStep("review");
  };

  const handleSave = async () => {
    if (!extracted) return;
    setSaving(true);
    setError("");

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const total = extracted.items.reduce(
      (sum, item) => sum + item.quantity * item.unit_price,
      0
    );

    const { data, error: dbError } = await supabase
      .from("orders")
      .insert({
        user_id: user.id,
        customer_name: extracted.customer_name,
        customer_email: extracted.customer_email || null,
        customer_phone: extracted.customer_phone || null,
        items: extracted.items,
        shipping_address: extracted.shipping_address || null,
        payment_method: (extracted.payment_method as any) || null,
        special_instructions: extracted.special_instructions || null,
        total_amount: total,
        status: "pending",
        source_message: manualMode ? null : message.trim(),
      })
      .select("id")
      .single();

    if (dbError) {
      toast.error("We couldn't save that order. Please try again.");
      setSaving(false);
      return;
    }

    toast.success("Order created successfully!");
    navigate(`/orders/${data.id}`);
  };

  const handleEdit = () => {
    setStep("input");
    setManualMode(true);
    if (extracted) {
      setCustomerName(extracted.customer_name);
      setCustomerEmail(extracted.customer_email);
      setCustomerPhone(extracted.customer_phone);
      setItems(extracted.items.length > 0 ? extracted.items : [{ name: "", quantity: 1, unit_price: 0 }]);
      setShippingStreet(extracted.shipping_address?.street || "");
      setShippingCity(extracted.shipping_address?.city || "");
      setShippingState(extracted.shipping_address?.state || "");
      setPaymentMethod(extracted.payment_method || "");
      setInstructions(extracted.special_instructions || "");
    }
  };

  const addItem = () => {
    setItems([...items, { name: "", quantity: 1, unit_price: 0 }]);
  };

  const removeItem = (index: number) => {
    if (items.length > 1) setItems(items.filter((_, i) => i !== index));
  };

  const updateItem = (index: number, field: keyof OrderItem, value: string | number) => {
    const updated = [...items];
    (updated[index] as any)[field] = value;
    setItems(updated);
  };

  const totalAmount = (extracted?.items || items).reduce(
    (sum, item) => sum + item.quantity * item.unit_price,
    0
  );

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      {/* Header */}
      <div>
        <h2 className="font-heading text-2xl font-bold text-foreground">
          New Order
        </h2>
        <p className="mt-1 text-sm text-foreground/60">
          {step === "input"
            ? "Paste a chat message or fill in order details manually"
            : "Review the extracted order before saving"}
        </p>
      </div>

      {error && (
        <div className="rounded-lg bg-destructive/10 px-4 py-3 text-sm text-destructive flex items-center gap-2">
          {error}
        </div>
      )}

      {step === "input" && (
        <div className="space-y-6">
          {/* AI Extraction */}
          {!manualMode && (
            <div className="rounded-xl border border-border bg-white p-6 shadow-sm">
              <div className="flex items-center gap-2 mb-4">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10">
                  <Sparkles className="h-4 w-4 text-primary" />
                </div>
                <h3 className="font-heading font-semibold text-foreground">
                  AI Extraction
                </h3>
              </div>
              <p className="text-sm text-foreground/60 mb-4">
                Paste a customer's chat message — WhatsApp, Instagram DM, SMS, or email —
                and we'll pull out the order details automatically.
              </p>
              <textarea
                rows={5}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder={`Example:\n"Hi! I'd like to order 2 large pepperoni pizzas and a Caesar salad. Delivery to 123 Main St, Apt 4B. Paying cash. Thanks!"`}
                className="w-full rounded-lg border border-border bg-white px-4 py-3 text-sm text-foreground placeholder:text-foreground/40 focus:outline-none focus:ring-2 focus:ring-ring/20 focus:border-primary resize-none"
              />
              <div className="mt-4 flex items-center gap-3">
                <button
                  onClick={handleExtract}
                  disabled={!message.trim() || extracting}
                  className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-on-primary hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {extracting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" /> Extracting…
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-4 w-4" /> Extract Order
                    </>
                  )}
                </button>
                <button
                  onClick={() => setManualMode(true)}
                  className="text-sm text-foreground/60 hover:text-foreground"
                >
                  or enter manually →
                </button>
              </div>
            </div>
          )}

          {/* Manual Entry */}
          {manualMode && (
            <div className="rounded-xl border border-border bg-white shadow-sm">
              <div className="border-b border-border px-6 py-4 flex items-center justify-between">
                <h3 className="font-heading font-semibold text-foreground">
                  Manual Entry
                </h3>
                <button
                  onClick={() => setManualMode(false)}
                  className="text-sm text-foreground/60 hover:text-foreground"
                >
                  ← Back to AI
                </button>
              </div>

              <div className="p-6 space-y-6">
                {/* Customer info */}
                <div className="space-y-4">
                  <h4 className="text-sm font-medium text-foreground flex items-center gap-2">
                    <User className="h-4 w-4" /> Customer
                  </h4>
                  <div className="grid gap-4 sm:grid-cols-3">
                    <input
                      placeholder="Full Name *"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      className="rounded-lg border border-border bg-white px-3 py-2 text-sm text-foreground placeholder:text-foreground/40 focus:outline-none focus:ring-2 focus:ring-ring/20 focus:border-primary"
                    />
                    <input
                      type="email"
                      placeholder="Email"
                      value={customerEmail}
                      onChange={(e) => setCustomerEmail(e.target.value)}
                      className="rounded-lg border border-border bg-white px-3 py-2 text-sm text-foreground placeholder:text-foreground/40 focus:outline-none focus:ring-2 focus:ring-ring/20 focus:border-primary"
                    />
                    <input
                      type="tel"
                      placeholder="Phone"
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      className="rounded-lg border border-border bg-white px-3 py-2 text-sm text-foreground placeholder:text-foreground/40 focus:outline-none focus:ring-2 focus:ring-ring/20 focus:border-primary"
                    />
                  </div>
                </div>

                {/* Items */}
                <div className="space-y-3">
                  <h4 className="text-sm font-medium text-foreground flex items-center gap-2">
                    <Package className="h-4 w-4" /> Items
                  </h4>
                  {items.map((item, i) => (
                    <div key={i} className="flex items-center gap-3">
                      <input
                        placeholder="Product name"
                        value={item.name}
                        onChange={(e) => updateItem(i, "name", e.target.value)}
                        className="flex-1 rounded-lg border border-border bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring/20 focus:border-primary"
                      />
                      <input
                        type="number"
                        min={1}
                        value={item.quantity}
                        onChange={(e) => updateItem(i, "quantity", parseInt(e.target.value) || 0)}
                        className="w-20 rounded-lg border border-border bg-white px-3 py-2 text-sm text-center focus:outline-none focus:ring-2 focus:ring-ring/20 focus:border-primary"
                        placeholder="Qty"
                      />
                      <input
                        type="number"
                        min={0}
                        step="0.01"
                        value={item.unit_price || ""}
                        onChange={(e) => updateItem(i, "unit_price", parseFloat(e.target.value) || 0)}
                        className="w-28 rounded-lg border border-border bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring/20 focus:border-primary"
                        placeholder="Price"
                      />
                      <button
                        onClick={() => removeItem(i)}
                        className="p-2 text-foreground/40 hover:text-destructive"
                        aria-label="Remove item"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                  <button
                    onClick={addItem}
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:text-primary/80"
                  >
                    <Plus className="h-4 w-4" /> Add item
                  </button>
                </div>

                {/* Shipping */}
                <div className="space-y-3">
                  <h4 className="text-sm font-medium text-foreground flex items-center gap-2">
                    <MapPin className="h-4 w-4" /> Shipping
                  </h4>
                  <div className="grid gap-3 sm:grid-cols-3">
                    <input
                      placeholder="Street"
                      value={shippingStreet}
                      onChange={(e) => setShippingStreet(e.target.value)}
                      className="rounded-lg border border-border bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring/20 focus:border-primary"
                    />
                    <input
                      placeholder="City"
                      value={shippingCity}
                      onChange={(e) => setShippingCity(e.target.value)}
                      className="rounded-lg border border-border bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring/20 focus:border-primary"
                    />
                    <input
                      placeholder="State"
                      value={shippingState}
                      onChange={(e) => setShippingState(e.target.value)}
                      className="rounded-lg border border-border bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring/20 focus:border-primary"
                    />
                  </div>
                </div>

                {/* Payment & Notes */}
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-foreground flex items-center gap-2">
                      <CreditCard className="h-4 w-4" /> Payment
                    </label>
                    <select
                      value={paymentMethod}
                      onChange={(e) => setPaymentMethod(e.target.value)}
                      className="w-full rounded-lg border border-border bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring/20 focus:border-primary"
                    >
                      <option value="">Select method…</option>
                      <option value="cash_on_delivery">Cash on Delivery</option>
                      <option value="bank_transfer">Bank Transfer</option>
                      <option value="credit_card">Credit Card</option>
                      <option value="mobile_payment">Mobile Payment</option>
                      <option value="other">Other</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-foreground flex items-center gap-2">
                      <FileText className="h-4 w-4" /> Notes
                    </label>
                    <input
                      placeholder="Special instructions"
                      value={instructions}
                      onChange={(e) => setInstructions(e.target.value)}
                      className="w-full rounded-lg border border-border bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring/20 focus:border-primary"
                    />
                  </div>
                </div>

                <button
                  onClick={handleManualReview}
                  className="w-full rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-on-primary hover:bg-primary/90"
                >
                  Review Order
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Review step */}
      {step === "review" && extracted && (
        <div className="rounded-xl border border-border bg-white shadow-sm">
          <div className="border-b border-border px-6 py-4">
            <h3 className="font-heading font-semibold text-foreground">
              Review Order
            </h3>
            <p className="text-sm text-foreground/60 mt-0.5">
              Please verify the details below, then save the order
            </p>
          </div>

          <div className="p-6 space-y-6">
            {/* Customer */}
            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-foreground/50 mb-2">
                Customer
              </h4>
              <div className="space-y-1">
                <p className="text-foreground font-medium">{extracted.customer_name}</p>
                {extracted.customer_email && (
                  <p className="text-sm text-foreground/60">
                    <Mail className="inline h-3.5 w-3.5 mr-1" />
                    {extracted.customer_email}
                  </p>
                )}
                {extracted.customer_phone && (
                  <p className="text-sm text-foreground/60">
                    <Phone className="inline h-3.5 w-3.5 mr-1" />
                    {extracted.customer_phone}
                  </p>
                )}
              </div>
            </div>

            {/* Items */}
            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-foreground/50 mb-2">
                Items
              </h4>
              <div className="divide-y divide-border rounded-lg border border-border">
                {extracted.items.map((item, i) => (
                  <div key={i} className="flex items-center justify-between px-4 py-3">
                    <div>
                      <p className="text-sm font-medium text-foreground">
                        {item.name}
                        {item.variant && (
                          <span className="text-foreground/50 ml-1">({item.variant})</span>
                        )}
                      </p>
                      <p className="text-xs text-foreground/50">x{item.quantity}</p>
                    </div>
                    <p className="text-sm font-medium text-foreground">
                      ${(item.quantity * item.unit_price).toFixed(2)}
                    </p>
                  </div>
                ))}
                <div className="flex items-center justify-between px-4 py-3 bg-muted/50 rounded-b-lg">
                  <p className="text-sm font-semibold text-foreground">Total</p>
                  <p className="text-sm font-semibold text-foreground">
                    ${totalAmount.toFixed(2)}
                  </p>
                </div>
              </div>
            </div>

            {/* Shipping */}
            {extracted.shipping_address &&
              (extracted.shipping_address.street || extracted.shipping_address.city) && (
                <div>
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-foreground/50 mb-2">
                    Shipping Address
                  </h4>
                  <p className="text-sm text-foreground">
                    {[
                      extracted.shipping_address.street,
                      extracted.shipping_address.city,
                      extracted.shipping_address.state,
                    ]
                      .filter(Boolean)
                      .join(", ")}
                  </p>
                </div>
              )}

            {/* Payment */}
            {extracted.payment_method && (
              <div>
                <h4 className="text-xs font-semibold uppercase tracking-wider text-foreground/50 mb-2">
                  Payment
                </h4>
                <p className="text-sm text-foreground capitalize">
                  {extracted.payment_method.replace(/_/g, " ")}
                </p>
              </div>
            )}

            {/* Notes */}
            {extracted.special_instructions && (
              <div>
                <h4 className="text-xs font-semibold uppercase tracking-wider text-foreground/50 mb-2">
                  Notes
                </h4>
                <p className="text-sm text-foreground/70">
                  {extracted.special_instructions}
                </p>
              </div>
            )}

            {/* Actions */}
            <div className="flex items-center gap-3 pt-2">
              <button
                onClick={handleSave}
                disabled={saving}
                className="flex-1 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-on-primary hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {saving ? "Saving…" : "Save Order"}
              </button>
              <button
                onClick={handleEdit}
                className="rounded-lg border border-border bg-white px-4 py-2.5 text-sm font-medium text-foreground hover:bg-muted"
              >
                Edit
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
