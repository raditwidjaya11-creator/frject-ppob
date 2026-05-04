import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";
import axios from "axios";
import crypto from "crypto";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // --- API Routes ---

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

  // Webhook for Digiflazz (Optional but recommended)
  app.post("/api/webhooks/digiflazz", (req, res) => {
    console.log("Digiflazz Webhook Received:", req.body);
    // Here you would find the transaction in Firestore and update its status
    res.json({ received: true });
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
