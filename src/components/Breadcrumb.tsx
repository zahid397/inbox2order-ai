import { Link, useLocation } from "react-router-dom";
import { ChevronRight, Home } from "lucide-react";

const routeLabels: Record<string, string> = {
  "": "Dashboard",
  orders: "Orders",
  "orders/new": "New Order",
  inventory: "Inventory",
  settings: "Settings",
};

export default function Breadcrumb() {
  const location = useLocation();
  const parts = location.pathname.split("/").filter(Boolean);

  // Don't show breadcrumb on dashboard (home)
  if (parts.length === 0) return null;

  const crumbs = [
    { label: "Dashboard", to: "/" },
    ...parts.map((_, i) => {
      const path = "/" + parts.slice(0, i + 1).join("/");
      const isId = parts[i].match(/^[0-9a-f-]{36}$/i);
      return {
        label: isId
          ? `Order #${parts[i].slice(0, 8)}`
          : routeLabels[parts.slice(0, i + 1).join("/")] || parts[i],
        to: path,
        isId,
      };
    }),
  ];

  return (
    <nav aria-label="Breadcrumb" className="mb-5">
      <ol className="flex items-center gap-1.5 text-sm">
        {crumbs.map((crumb, i) => (
          <li key={crumb.to} className="flex items-center gap-1.5">
            {i > 0 && <ChevronRight className="h-3.5 w-3.5 text-foreground/30 shrink-0" />}
            {i === 0 ? (
              <Link
                to={crumb.to}
                className="inline-flex items-center gap-1 text-foreground/50 hover:text-primary transition-colors"
              >
                <Home className="h-3.5 w-3.5" />
                Dashboard
              </Link>
            ) : i === crumbs.length - 1 ? (
              <span className="text-foreground font-medium truncate max-w-[200px]">
                {crumb.label}
              </span>
            ) : (
              <Link
                to={crumb.to}
                className="text-foreground/50 hover:text-primary transition-colors truncate max-w-[160px]"
              >
                {crumb.label}
              </Link>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
