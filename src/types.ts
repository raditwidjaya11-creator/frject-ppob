export type UserRole = "super_admin" | "admin" | "mitra" | "user";

export interface UserProfile {
  uid: string;
  email: string;
  display_name: string;
  phone_number?: string;
  role: UserRole;
  referred_by?: string;
  referral_code?: string;
  created_at: any;
  updated_at: any;
  is_active: boolean;
  markup?: number;
}

export interface Balance {
  user_id: string;
  amount: number;
  currency: string;
  updated_at: any;
}

export interface Product {
  id: string;
  vendor_code: string;
  name: string;
  category: string;
  vendor_price: number;
  sell_price: number;
  status?: "active" | "inactive";
}

export interface FAQItem {
  question: string;
  answer: string;
  keywords: string[];
  category: "akun" | "topup" | "transaksi" | "pembayaran" | "keamanan" | "error" | "mitra" | "kendala_transaksi" | "keamanan_akun" | "promo";
}

export interface ChatMessage {
  id: string;
  text: string;
  sender: "user" | "bot";
  timestamp: any;
}

export interface ChatLog {
  id?: string;
  user_id?: string;
  user_email?: string;
  last_message: string;
  status: "unanswered" | "replied";
  created_at: any;
}

export interface PaymentMethod {
  id: string;
  bank_name: string;
  account_number: string;
  account_holder: string;
  is_active: boolean;
  created_at: any;
  updated_at: any;
}

export interface QRISPayment {
  id: string;
  image_url: string;
  is_active: boolean;
  created_at: any;
  updated_at: any;
  storage_path?: string;
}

export interface Transaction {
  id?: string;
  user_id: string;
  product_id: string;
  product_name: string;
  category: string;
  target_account: string;
  base_price: number;
  admin_fee: number;
  markup: number;
  total_price: number;
  status: "pending" | "processing" | "success" | "failed" | "refunding";
  ref_id: string;
  vendor_ref?: string;
  sn?: string;
  message?: string;
  created_at: any;
  updated_at: any;
}

export interface Topup {
  id?: string;
  user_id: string;
  user_name?: string;
  amount: number;
  payment_method: string;
  status: "pending" | "approved" | "rejected";
  proof_img?: string;
  admin_note?: string;
  created_at: any;
}
