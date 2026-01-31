"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const env_1 = require("./config/env");
const wallet_routes_1 = __importDefault(require("./routes/wallet.routes"));
const gateway_routes_1 = __importDefault(require("./routes/gateway.routes"));
const app = (0, express_1.default)();
// Global Middleware
app.use((0, cors_1.default)());
app.use(express_1.default.json());
// Feature A: Wallet Provider Routes
// Endpoint: POST /api/wallet/create
app.use("/api/wallet", wallet_routes_1.default);
// Feature B: x402 Gateway Routes
// Endpoint: GET /gateway/buy/premium-dataset
app.use("/gateway", gateway_routes_1.default);
// Health Check
app.get("/", (req, res) => {
    res.json({
        status: "active",
        service: "Vault402 Agent Infrastructure",
        version: "1.0.0",
    });
});
// Start Server
/*
In a production environment (like Vercel/Lambda), you might export the app
instead of listening directly. For this standalone server, we listen here.
*/
if (require.main === module) {
    // Initialize Database
    const { AppDataSource } = require("./db/dataSource");
    AppDataSource.initialize()
        .then(() => {
        console.log("💾 Data Source has been initialized!");
        const { Wallet } = require("./entities/Wallet");
        const repo = AppDataSource.getRepository(Wallet);
        repo.findOne({ where: {} }).then((w) => {
            if (w) {
                console.log(`\n💳 Active Wallet: ${w.address}`);
            }
        });
        app.listen(env_1.config.port, () => {
            console.log(`\n🚀 Vault402 Server is running on port ${env_1.config.port}`);
            console.log(`\nEndpoints:`);
            console.log(`  POST /api/wallet/create      (Create new agent wallet)`);
            console.log(`  GET  /gateway/buy/premium-dataset  (Protected x402 route)`);
        });
    })
        .catch((err) => {
        console.error("Error during Data Source initialization", err);
    });
}
exports.default = app;
