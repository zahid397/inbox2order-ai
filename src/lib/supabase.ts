import { createClient } from "@supabase/supabase-js";

const supabaseUrl = "https://yfmazhgerunejcqhidjf.supabase.co";
const supabaseAnonKey =
  "sb_publishable_5OBxOKHXw2QCOEvD0168Wg__wE6nZ_6";

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export interface Database {
  public: {
    Tables: {
      orders: {
        Row: Order;
        Insert: Omit<Order, "id" | "created_at" | "updated_at">;
        Update: Partial<Omit<Order, "id" | "created_at" | "updated_at">>;
      };
      inventory: {
        Row: InventoryItem;
        Insert: Omit<InventoryItem, "id" | "created_at" | "updated_at">;
        Update: Partial<Omit<InventoryItem, "id" | "created_at" | "updated_at">>;
      };
      profiles: {
        Row: Profile;
        Insert: Omit<Profile, "created_at">;
        Update: Partial<Omit<Profile, "created_at">>;
      };
    };
  };
}

export type OrderStatus =
  | "draft"
  | "pending"
  | "confirmed"
  | "processing"
  | "shipped"
  | "delivered"
  | "cancelled";

export type PaymentMethod =
  | "cash_on_delivery"
  | "bank_transfer"
  | "credit_card"
  | "mobile_payment"
  | "other";

export interface OrderItem {
  name: string;
  quantity: number;
  unit_price: number;
  variant?: string;
}

export interface ShippingAddress {
  street?: string;
  city?: string;
  state?: string;
  zip?: string;
  country?: string;
}

export interface Order {
  id: string;
  user_id: string;
  customer_name: string;
  customer_email: string | null;
  customer_phone: string | null;
  items: OrderItem[];
  shipping_address: ShippingAddress | null;
  payment_method: PaymentMethod | null;
  special_instructions: string | null;
  total_amount: number | null;
  status: OrderStatus;
  source_message: string | null;
  created_at: string;
  updated_at: string;
}

export interface InventoryItem {
  id: string;
  user_id: string;
  product_name: string;
  sku: string | null;
  quantity: number;
  unit_price: number | null;
  low_stock_threshold: number;
  created_at: string;
  updated_at: string;
}

export interface Profile {
  id: string;
  full_name: string | null;
  avatar_url: string | null;
  created_at: string;
}
