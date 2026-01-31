"use strict";
/**
 * Vault402 - The Agent Financial Protocol
 *
 * Exports the core middleware and types for usage in other applications.
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.agentFetch = exports.requirePayment = void 0;
// Middleware
// Middleware
var x402_middleware_1 = require("./middlewares/x402.middleware");
Object.defineProperty(exports, "requirePayment", { enumerable: true, get: function () { return x402_middleware_1.requirePayment; } });
// Client SDK
var agent_fetch_1 = require("./client/agent-fetch");
Object.defineProperty(exports, "agentFetch", { enumerable: true, get: function () { return agent_fetch_1.agentFetch; } });
