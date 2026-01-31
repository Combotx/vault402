"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppDataSource = void 0;
require("reflect-metadata");
const typeorm_1 = require("typeorm");
const Wallet_1 = require("../entities/Wallet");
const env_1 = require("../config/env");
exports.AppDataSource = new typeorm_1.DataSource({
    type: "postgres",
    url: env_1.config.db.url ||
        "postgres://vault_user:vault_password@127.0.0.1:5433/vault402_db",
    synchronize: true, // Auto-create tables for dev; distinct from migrations
    logging: false,
    entities: [Wallet_1.Wallet],
    migrations: [],
    subscribers: [],
});
