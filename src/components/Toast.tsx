import { Toaster as HotToaster } from "react-hot-toast";

export default function Toast() {
  return (
    <HotToaster
      position="top-right"
      toastOptions={{
        duration: 4000,
        style: {
          background: "#fff",
          color: "#1E1B4B",
          border: "1px solid #E0E7FF",
          borderRadius: "12px",
          padding: "12px 16px",
          fontSize: "14px",
          fontWeight: 500,
          boxShadow: "0 10px 15px rgba(0,0,0,0.1)",
        },
        success: {
          iconTheme: { primary: "#059669", secondary: "#fff" },
        },
        error: {
          iconTheme: { primary: "#DC2626", secondary: "#fff" },
        },
      }}
    />
  );
}
