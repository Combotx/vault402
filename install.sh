#!/bin/bash

# VAULT402 INSTALLER (PROTOCOL ONLY)

echo "🏦 Installing Vault402 Financial Protocol..."

# 1. Check for Node.js
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is required. Install it from https://nodejs.org/"
    exit 1
fi

# 2. Initialize Project if needed
if [ ! -f package.json ]; then
    echo "📦 Initializing new Node.js project..."
    npm init -y
fi

# 3. Install Library
echo "⬇️  Installing vault402 package..."
npm install vault402

# 4. Generate Wallet
echo "🔑 Generating Agent Wallet..."
npx vault402 init --ai

echo ""
echo "✅ Installation Complete!"
echo "Next Steps:"
echo "1. Save your Private Key securely (e.g. in .env)"
echo "2. Import the library: import { agentFetch } from 'vault402'"
