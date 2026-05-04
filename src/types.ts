export type UserRole = "super_admin" | "admin" | "mitra" | "user";

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  phoneNumber?: string;
  role: UserRole;
  referredBy?: string;
  referralCode?: string;
  createdAt: any;
  updatedAt: any;
  isActive: boolean;
  markup?: number;
}

export interface Balance {
  userId: string;
  amount: number;
  currency: string;
  updatedAt: any;
}

export interface Product {
  id?: string;
  code: string;
  name: string;
  category: string;
  brand: string;
  type: string;
  basePrice: number;
  adminMarkup: number;
  status: "active" | "inactive";
  desc?: string;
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
  userId?: string;
  userEmail?: string;
  lastMessage: string;
  status: "unanswered" | "replied";
  createdAt: any;
}

export interface PaymentMethod {
  id: string;
  bankName: string;
  accountNumber: string;
  accountHolder: string;
  isActive: boolean;
  createdAt: any;
  updatedAt: any;
}

export interface QRISPayment {
  id: string;
  imageUrl: string;
  isActive: boolean;
  createdAt: any;
  updatedAt: any;
}

export interface Transaction {
  id?: string;
  userId: string;
  productId: string;
  productName: string;
  category: string;
  targetAccount: string;
  basePrice: number;
  adminFee: number;
  markup: number;
  totalPrice: number;
  status: "pending" | "processing" | "success" | "failed" | "refunding";
  refId: string;
  vendorRef?: string;
  sn?: string;
  message?: string;
  createdAt: any;
  updatedAt: any;
}

export interface Topup {
  id?: string;
  userId: string;
  amount: number;
  paymentMethod: string;
  status: "pending" | "approved" | "rejected";
  proofImg?: string;
  adminNote?: string;
  createdAt: any;
}
