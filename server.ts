import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";
import axios from "axios";
import crypto from "crypto";
import { createClient } from "@supabase/supabase-js";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Initialize Supabase with Service Role Key for backend operations
  const supabaseUrl = process.env.VITE_SUPABASE_URL || "";
  const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || "";
  const supabase = createClient(supabaseUrl, supabaseServiceKey);

  app.use(express.json());

  // --- API Routes ---
  app.get("/api/health", (req, res) => {
    res.json({ 
      status: "ok", 
      supabase_configured: !!process.env.VITE_SUPABASE_URL && !process.env.VITE_SUPABASE_URL.includes('placeholder'),
      digiflazz_configured: !!process.env.DIGIFLAZZ_USERNAME && !!process.env.DIGIFLAZZ_API_KEY,
      supabase_admin_ready: !!supabaseServiceKey
    });
  });

  // Digiflazz Proxy / Handler
  app.post("/api/digiflazz/pricelist", async (req, res) => {
    try {
      const { DIGIFLAZZ_USERNAME, DIGIFLAZZ_API_KEY } = process.env;
      if (!DIGIFLAZZ_USERNAME || !DIGIFLAZZ_API_KEY) {
        // Return dummy data if keys missing for demo
        return res.json({
          data: [
            { product_name: "Pulsa Telkomsel 5rb", buyer_sku_code: "ts5", price: 5200, category: "Pulsa", brand: "Telkomsel", seller_name: "Digiflazz", buyer_product_status: true, seller_product_status: true },
            { product_name: "Pulsa Indosat 10rb", buyer_sku_code: "is10", price: 10100, category: "Pulsa", brand: "Indosat", seller_name: "Digiflazz", buyer_product_status: true, seller_product_status: true },
            { product_name: "PLN 20rb", buyer_sku_code: "pln20", price: 20200, category: "PLN", brand: "PLN", seller_name: "Digiflazz", buyer_product_status: true, seller_product_status: true },
            { product_name: "ML 86 Diamonds", buyer_sku_code: "ml86", price: 21000, category: "Games", brand: "Mobile Legends", seller_name: "Digiflazz", buyer_product_status: true, seller_product_status: true },
          ]
        });
      }

      const sign = crypto
        .createHash("md5")
        .update(DIGIFLAZZ_USERNAME + DIGIFLAZZ_API_KEY + "pricelist")
        .digest("hex");

      const response = await axios.post("https://api.digiflazz.com/v1/price-list", {
        cmd: "prepaid",
        username: DIGIFLAZZ_USERNAME,
        sign: sign,
      });

      res.json(response.data);
    } catch (error: any) {
      console.error("Digiflazz Error:", error.response?.data || error.message);
      res.status(500).json({ error: "Failed to fetch pricelist" });
    }
  });

  app.post("/api/digiflazz/transaction", async (req, res) => {
    const { sku, customer_no, ref_id } = req.body;
    try {
      const { DIGIFLAZZ_USERNAME, DIGIFLAZZ_API_KEY } = process.env;
      if (!DIGIFLAZZ_USERNAME || !DIGIFLAZZ_API_KEY) {
         // Mock success for demo
         return res.json({
           data: {
             ref_id,
             status: "Pending",
             message: "Transaction accepted (Demo Mode)",
             sn: "DEMO-12345678"
           }
         });
      }

      const sign = crypto
        .createHash("md5")
        .update(DIGIFLAZZ_USERNAME + DIGIFLAZZ_API_KEY + ref_id)
        .digest("hex");

      const response = await axios.post("https://api.digiflazz.com/v1/transaction", {
        username: DIGIFLAZZ_USERNAME,
        buyer_sku_code: sku,
        customer_no: customer_no,
        ref_id: ref_id,
        sign: sign,
      });

      res.json(response.data);
    } catch (error: any) {
      console.error("Digiflazz Transaction Error:", error.response?.data || error.message);
      res.status(500).json({ error: "Transaction failed" });
    }
  });

  // Webhook for Digiflazz / PPOB Status Updates
  app.post("/api/webhooks/status", async (req, res) => {
    // 1. Signature Check (Hardening)
    const signature = req.headers["x-hub-signature"] || req.headers["x-digiflazz-hmac"];
    const webhookSecret = process.env.WEBHOOK_SECRET;
    
    if (webhookSecret && signature) {
      const hmac = crypto.createHmac("sha256", webhookSecret);
      const digest = "sha256=" + hmac.update(JSON.stringify(req.body)).digest("hex");
      if (signature !== digest) {
        console.error("Invalid Webhook Signature");
        return res.status(401).json({ error: "Invalid signature" });
      }
    }

    console.log("PPOB Webhook Received:", req.body);
    
    const payload = req.body.data || req.body;
    const { status, vendor_ref, ref_id, sn, message } = payload;
    const lookupRef = ref_id || vendor_ref;

    if (!lookupRef) {
      return res.status(400).json({ error: "Missing reference ID" });
    }

    try {
      // 2. Fetch Transaction to check if already processed and get prices for profit
      const { data: trx, error: fetchError } = await supabase
        .from('transactions')
        .select('*')
        .or(`ref_id.eq.${lookupRef},vendor_ref.eq.${lookupRef}`)
        .single();

      if (fetchError || !trx) {
        console.error("Transaction not found:", lookupRef);
        return res.status(404).json({ error: "Transaction not found" });
      }

      if (trx.processed) {
        return res.json({ success: true, message: "Already processed" });
      }

      const normalizedStatus = status?.toLowerCase();
      let dbStatus = "pending";
      let isSuccess = false;
      
      if (normalizedStatus === "success" || normalizedStatus === "sukses") {
        dbStatus = "success";
        isSuccess = true;
      } else if (normalizedStatus === "failed" || normalizedStatus === "gagal") {
        dbStatus = "failed";
      }

      // 3. Update the transaction
      const { error: updateError } = await supabase
        .from('transactions')
        .update({
          status: dbStatus,
          sn: sn || payload.sn || trx.sn,
          message: message || payload.message || trx.message,
          processed: isSuccess || dbStatus === "failed", // Mark as processed if success or fail
          updated_at: new Date().toISOString()
        })
        .eq('id', trx.id);

      if (updateError) {
        throw updateError;
      }

      // 4. Profit Logging (Only if SUCCESS)
      if (isSuccess) {
        const profit = (trx.total_price || 0) - (trx.base_price || 0);
        
        await supabase.from('profit_logs').insert([{
          order_id: trx.id,
          user_id: trx.user_id,
          profit: profit,
          product_code: trx.product_id,
          created_at: new Date().toISOString()
        }]);

        console.log(`Profit logged for order ${trx.id}: Rp ${profit}`);
      }

      console.log(`Transaction ${lookupRef} updated to ${dbStatus}`);
      res.json({ success: true, message: `Status updated to ${dbStatus}` });
    } catch (error: any) {
      console.error("Webhook Handler Error:", error.message);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // --- TRIPAY INTEGRATION ---

  app.post("/api/payment/create", async (req, res) => {
    const { orderId } = req.body;
    if (!orderId) return res.status(400).json({ error: "Order ID required" });

    try {
      // 1. Fetch Order Details from Supabase
      const { data: order, error: orderError } = await supabase
        .from('transactions')
        .select(`
          *,
          profiles:user_id (email, name)
        `)
        .eq('id', orderId)
        .single();

      if (orderError || !order) {
        return res.status(404).json({ error: "Order not found" });
      }

      const { TRIPAY_API_KEY, TRIPAY_PRIVATE_KEY, TRIPAY_MERCHANT_CODE } = process.env;
      
      if (!TRIPAY_API_KEY || !TRIPAY_PRIVATE_KEY || !TRIPAY_MERCHANT_CODE) {
        // Mock response if keys are missing
        return res.json({
          checkout_url: `https://tripay.co.id/checkout/MOCK-${orderId}`,
          reference: `TRP-MOCK-${orderId}`
        });
      }

      // 2. Prepare Tripay Request
      const method = req.body.method || 'BRIVA'; // Default method
      const expiry = Math.floor(Date.now() / 1000) + (24 * 60 * 60); // 24 hours
      const merchantRef = order.ref_id;

      const signature = crypto
        .createHmac('sha256', TRIPAY_PRIVATE_KEY)
        .update(TRIPAY_MERCHANT_CODE + merchantRef + order.total_price)
        .digest('hex');

      const tripayData = {
        method,
        merchant_ref: merchantRef,
        amount: order.total_price,
        customer_name: (order.profiles as any)?.name || 'Customer',
        customer_email: (order.profiles as any)?.email || 'customer@example.com',
        order_items: [
          {
            sku: order.product_id,
            name: order.product_name,
            price: order.total_price,
            quantity: 1
          }
        ],
        callback_url: process.env.TRIPAY_CALLBACK_URL || `${process.env.APP_URL}/api/webhooks/tripay`,
        return_url: `${process.env.APP_URL}/history`,
        expired_time: expiry,
        signature
      };

      const tripayRes = await axios.post(
        'https://tripay.co.id/api-sandbox/transaction/create',
        tripayData,
        {
          headers: { Authorization: `Bearer ${TRIPAY_API_KEY}` }
        }
      );

      // 3. Update Order with Tripay Reference
      if (tripayRes.data.success) {
        await supabase
          .from('transactions')
          .update({ vendor_ref: tripayRes.data.data.reference })
          .eq('id', orderId);

        res.json({
          checkout_url: tripayRes.data.data.checkout_url,
          reference: tripayRes.data.data.reference
        });
      } else {
        res.status(400).json({ error: tripayRes.data.message });
      }

    } catch (error: any) {
      console.error("Tripay Create Error:", error.response?.data || error.message);
      res.status(500).json({ error: "Failed to create payment" });
    }
  });

  app.post("/api/webhooks/tripay", async (req, res) => {
    const signature = req.headers['x-callback-signature'] as string;
    const privateKey = process.env.TRIPAY_PRIVATE_KEY || "";
    
    if (!signature) return res.status(401).send('Invalid signature');

    const expectedSignature = crypto
      .createHmac('sha256', privateKey)
      .update(JSON.stringify(req.body))
      .digest('hex');

    if (signature !== expectedSignature) {
      console.error("Tripay Signature Mismatch");
      return res.status(401).send('Signature mismatch');
    }

    if (req.headers['x-callback-event'] !== 'payment_status') {
      return res.send('Ignoring event');
    }

    const { reference, merchant_ref, status } = req.body;
    console.log(`Tripay Webhook: ${merchant_ref} is ${status}`);

    try {
      // Fetch the transaction with user details
      const { data: trx, error: fetchError } = await supabase
        .from('transactions')
        .select('*')
        .eq('ref_id', merchant_ref)
        .single();

      if (fetchError || !trx) return res.status(404).send('Transaction not found');
      if (trx.processed) return res.send('Already processed');

      if (status === 'PAID') {
        // 1. Mark Payment as Success in DB
        await supabase
          .from('transactions')
          .update({
            status: 'processing', // Move to processing before Digiflazz
            updated_at: new Date().toISOString()
          })
          .eq('id', trx.id);

        // 2. Trigger Digiflazz Transaction
        const { DIGIFLAZZ_USERNAME, DIGIFLAZZ_API_KEY } = process.env;
        if (DIGIFLAZZ_USERNAME && DIGIFLAZZ_API_KEY) {
          const sign = crypto
            .createHash("md5")
            .update(DIGIFLAZZ_USERNAME + DIGIFLAZZ_API_KEY + trx.ref_id)
            .digest("hex");

          try {
            await axios.post("https://api.digiflazz.com/v1/transaction", {
              username: DIGIFLAZZ_USERNAME,
              buyer_sku_code: trx.product_id,
              customer_no: trx.target_account,
              ref_id: trx.ref_id,
              sign: sign,
            });
            console.log(`Digiflazz triggered for ${trx.ref_id}`);
          } catch (dgError: any) {
            console.error("Digiflazz Trigger Error:", dgError.response?.data || dgError.message);
          }
        }
      } else if (status === 'EXPIRED' || status === 'FAILED') {
        await supabase
          .from('transactions')
          .update({
            status: 'failed',
            processed: true,
            updated_at: new Date().toISOString()
          })
          .eq('id', trx.id);
      }

      res.send('OK');
    } catch (error: any) {
      console.error("Tripay Webhook Processing Error:", error.message);
      res.status(500).send('Internal Error');
    }
  });

  // --- Vite / Static Handling ---

  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
