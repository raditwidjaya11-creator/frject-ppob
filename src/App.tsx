import React from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./contexts/AuthContext";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Transaction from "./pages/Transaction";
import History from "./pages/History";
import Topup from "./pages/Topup";
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminProducts from "./pages/admin/AdminProducts";
import AdminPaymentMethods from "./pages/admin/AdminPaymentMethods";
import AdminQRIS from "./pages/admin/AdminQRIS";
import AdminUsers from "./pages/admin/AdminUsers";
import Chatbot from "./components/Chatbot";
import FAQ from "./pages/FAQ";
import TermsConditions from "./pages/TermsConditions";
import Settings from "./pages/Settings";
import AdminChatLogs from "./pages/admin/AdminChatLogs";
import Sidebar from "./components/Sidebar";
import Navbar from "./components/Navbar";
import { ConfigWarning } from "./components/ConfigWarning";

const PrivateRoute = ({ children }: { children: React.ReactNode }) => {
  const { user, isAdmin, loading } = useAuth();
  if (loading) return <div className="h-screen w-full flex items-center justify-center">Loading...</div>;
  if (!user) return <Navigate to="/login" />;
  
  // If user is admin and trying to access root, redirect to admin
  // This is a bit tricky if we have other shared pages. 
  // Let's just do it in the root route component itself.
  return <>{children}</>;
};

const AdminRoute = ({ children }: { children: React.ReactNode }) => {
  const { user, isAdmin, loading } = useAuth();
  if (loading) return <div className="h-screen w-full flex items-center justify-center">Loading...</div>;
  return user && isAdmin ? <>{children}</> : <Navigate to="/" />;
};

const Layout = ({ children }: { children: React.ReactNode }) => {
  return (
    <div className="flex min-h-screen bg-surface-bg text-slate-300 relative">
      <div className="mesh-bg"></div>
      <Sidebar />
      <div className="flex-1 flex flex-col md:ml-64 relative">
        <Navbar />
        <main className="p-4 md:p-8 flex-1">
          {children}
        </main>
      </div>
    </div>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <ConfigWarning />
      <Router>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route
            path="/"
            element={
              <PrivateRoute>
                <Layout>
                  <Dashboard />
                </Layout>
              </PrivateRoute>
            }
          />
          <Route
            path="/transaction"
            element={
              <PrivateRoute>
                <Layout>
                  <Transaction />
                </Layout>
              </PrivateRoute>
            }
          />
          <Route
            path="/history"
            element={
              <PrivateRoute>
                <Layout>
                  <History />
                </Layout>
              </PrivateRoute>
            }
          />
          <Route
            path="/topup"
            element={
              <PrivateRoute>
                <Layout>
                  <Topup />
                </Layout>
              </PrivateRoute>
            }
          />
          
          {/* Admin Routes */}
          <Route
            path="/admin"
            element={
              <AdminRoute>
                <Layout>
                  <AdminDashboard />
                </Layout>
              </AdminRoute>
            }
          />
          <Route
            path="/admin/products"
            element={
              <AdminRoute>
                <Layout>
                  <AdminProducts />
                </Layout>
              </AdminRoute>
            }
          />
          <Route
            path="/admin/payment-methods"
            element={
              <AdminRoute>
                <Layout>
                  <AdminPaymentMethods />
                </Layout>
              </AdminRoute>
            }
          />
          <Route
            path="/admin/qris"
            element={
              <AdminRoute>
                <Layout>
                  <AdminQRIS />
                </Layout>
              </AdminRoute>
            }
          />
          <Route
            path="/faq"
            element={
              <Layout>
                <FAQ />
              </Layout>
            }
          />
          <Route
            path="/terms"
            element={
              <Layout>
                <TermsConditions />
              </Layout>
            }
          />
          <Route
            path="/settings"
            element={
              <Layout>
                <Settings />
              </Layout>
            }
          />
          <Route
            path="/admin/users"
            element={
              <AdminRoute>
                <Layout>
                  <AdminUsers />
                </Layout>
              </AdminRoute>
            }
          />
          <Route
            path="/admin/chat-logs"
            element={
              <AdminRoute>
                <Layout>
                  <AdminChatLogs />
                </Layout>
              </AdminRoute>
            }
          />
        </Routes>
        <Chatbot />
      </Router>
    </AuthProvider>
  );
}
