import { useEffect, useState } from "react";
import { supabase, type InventoryItem } from "../lib/supabase";
import { Plus, Trash2, AlertTriangle, Package, Search } from "lucide-react";
import { toast } from "react-hot-toast";
import ConfirmModal from "../components/ConfirmModal";
import { SkeletonLine } from "../components/Skeleton";
import Pagination from "../components/Pagination";

const PAGE_SIZE = 10;

export default function Inventory() {
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [page, setPage] = useState(1);

  // New item form
  const [showForm, setShowForm] = useState(false);
  const [productName, setProductName] = useState("");
  const [sku, setSku] = useState("");
  const [quantity, setQuantity] = useState(0);
  const [unitPrice, setUnitPrice] = useState("");
  const [lowStock, setLowStock] = useState(10);

  // Confirm delete
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    fetchInventory();
  }, []);

  const fetchInventory = async () => {
    setLoading(true);
    const { data } = await supabase
      .from("inventory")
      .select("*")
      .order("product_name", { ascending: true });
    setItems(data || []);
    setPage(1);
    setLoading(false);
  };

  const handleAdd = async () => {
    if (!productName.trim()) return;
    setSaving(true);
    setError("");

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { error: dbError } = await supabase.from("inventory").insert({
      user_id: user.id,
      product_name: productName.trim(),
      sku: sku.trim() || null,
      quantity,
      unit_price: unitPrice ? parseFloat(unitPrice) : null,
      low_stock_threshold: lowStock,
    });

    if (dbError) {
      setError("Couldn't add item. Please try again.");
      setSaving(false);
      return;
    }

    toast.success(`"${productName.trim()}" added to inventory`);
    setProductName("");
    setSku("");
    setQuantity(0);
    setUnitPrice("");
    setLowStock(10);
    setShowForm(false);
    setSaving(false);
    fetchInventory();
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    setDeleting(true);

    const { error: dbError } = await supabase
      .from("inventory")
      .delete()
      .eq("id", deleteId);

    if (dbError) {
      toast.error("Couldn't delete the item. Please try again.");
    } else {
      toast.success("Item removed from inventory");
    }

    setDeleting(false);
    setDeleteId(null);
    fetchInventory();
  };

  const handleUpdateQuantity = async (id: string, qty: number) => {
    await supabase.from("inventory").update({ quantity: qty }).eq("id", id);
    fetchInventory();
  };

  const filtered = search.trim()
    ? items.filter(
        (i) =>
          i.product_name.toLowerCase().includes(search.toLowerCase()) ||
          (i.sku || "").toLowerCase().includes(search.toLowerCase())
      )
    : items;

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
            Inventory
          </h2>
          <p className="mt-1 text-sm text-foreground/60">
            {items.length} product{items.length !== 1 ? "s" : ""}
          </p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-on-primary hover:bg-primary/90 cursor-pointer"
        >
          <Plus className="h-4 w-4" /> Add Product
        </button>
      </div>

      {error && (
        <div className="rounded-lg bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {error}
        </div>
      )}

      {/* Add form */}
      {showForm && (
        <div className="rounded-xl border border-border bg-white p-6 shadow-sm">
          <h3 className="font-heading font-semibold text-foreground mb-4">
            New Product
          </h3>
          <div className="grid gap-4 sm:grid-cols-5">
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-foreground/50 mb-1">
                Product Name *
              </label>
              <input
                value={productName}
                onChange={(e) => setProductName(e.target.value)}
                placeholder="e.g. Blue T-Shirt"
                className="w-full rounded-lg border border-border bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring/20 focus:border-primary"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-foreground/50 mb-1">
                SKU
              </label>
              <input
                value={sku}
                onChange={(e) => setSku(e.target.value)}
                placeholder="e.g. TSH-BLU"
                className="w-full rounded-lg border border-border bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring/20 focus:border-primary"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-foreground/50 mb-1">
                Quantity
              </label>
              <input
                type="number"
                min={0}
                value={quantity}
                onChange={(e) => setQuantity(parseInt(e.target.value) || 0)}
                className="w-full rounded-lg border border-border bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring/20 focus:border-primary"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-foreground/50 mb-1">
                Unit Price ($)
              </label>
              <input
                type="number"
                min={0}
                step="0.01"
                value={unitPrice}
                onChange={(e) => setUnitPrice(e.target.value)}
                placeholder="0.00"
                className="w-full rounded-lg border border-border bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring/20 focus:border-primary"
              />
            </div>
          </div>
          <div className="mt-4 flex items-center gap-3">
            <button
              onClick={handleAdd}
              disabled={saving || !productName.trim()}
              className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-on-primary hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
            >
              {saving ? "Saving…" : "Save Product"}
            </button>
            <button
              onClick={() => setShowForm(false)}
              className="text-sm text-foreground/60 hover:text-foreground cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Search */}
      {items.length > 0 && (
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-foreground/40" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search products…"
            className="w-full max-w-sm rounded-lg border border-border bg-white pl-10 pr-4 py-2.5 text-sm text-foreground placeholder:text-foreground/40 focus:outline-none focus:ring-2 focus:ring-ring/20 focus:border-primary"
          />
        </div>
      )}

      {/* Table / Empty */}
      {loading ? (
        <div className="rounded-xl border border-border bg-white shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  {["Product", "SKU", "Price", "Stock", ""].map((h) => (
                    <th key={h} className="px-6 py-3">
                      <SkeletonLine className="w-12 h-3" />
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i}>
                    {Array.from({ length: 5 }).map((_, j) => (
                      <td key={j} className="px-6 py-4">
                        <SkeletonLine className="w-full max-w-[120px]" />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : items.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-border bg-white py-20 text-center">
          <Package className="h-12 w-12 text-foreground/20 mb-3" />
          <p className="text-foreground/60 font-medium">Inventory is empty</p>
          <p className="text-sm text-foreground/40 mt-1">
            Add your products to track stock levels
          </p>
        </div>
      ) : (
        <div className="rounded-xl border border-border bg-white shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border text-left text-xs font-medium text-foreground/50 uppercase tracking-wider sticky top-0 bg-white z-10">
                  <th className="px-6 py-3">Product</th>
                  <th className="px-6 py-3">SKU</th>
                  <th className="px-6 py-3">Price</th>
                  <th className="px-6 py-3">Stock</th>
                  <th className="px-6 py-3"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {paginated.map((item, idx) => {
                  const isLow = item.quantity <= item.low_stock_threshold;
                  return (
                    <tr
                      key={item.id}
                      className={`hover:bg-muted/50 transition-colors ${
                        idx % 2 === 0 ? "bg-white" : "bg-muted/20"
                      }`}
                    >
                      <td className="px-6 py-4">
                        <p className="text-sm font-medium text-foreground">
                          {item.product_name}
                        </p>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-xs font-mono text-foreground/50">
                          {item.sku || "—"}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm text-foreground/70 text-right tabular-nums">
                        {item.unit_price != null
                          ? `$${Number(item.unit_price).toFixed(2)}`
                          : "—"}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() =>
                              handleUpdateQuantity(
                                item.id,
                                Math.max(0, item.quantity - 1)
                              )
                            }
                            className="h-7 w-7 rounded border border-border text-sm text-foreground/60 hover:bg-muted cursor-pointer"
                          >
                            −
                          </button>
                          <span
                            className={`text-sm font-medium min-w-[2ch] text-center ${
                              isLow ? "text-destructive" : "text-foreground"
                            }`}
                          >
                            {item.quantity}
                          </span>
                          <button
                            onClick={() =>
                              handleUpdateQuantity(item.id, item.quantity + 1)
                            }
                            className="h-7 w-7 rounded border border-border text-sm text-foreground/60 hover:bg-muted cursor-pointer"
                          >
                            +
                          </button>
                          {isLow && (
                            <AlertTriangle className="h-4 w-4 text-destructive" />
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button
                          onClick={() => setDeleteId(item.id)}
                          className="p-1.5 text-foreground/40 hover:text-destructive cursor-pointer"
                          aria-label={`Delete ${item.product_name}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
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

      {/* Confirm delete modal */}
      <ConfirmModal
        open={deleteId !== null}
        title="Delete Product"
        message="Are you sure you want to remove this product from your inventory? This action can't be undone."
        confirmLabel={deleting ? "Deleting…" : "Delete"}
        destructive
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
}
