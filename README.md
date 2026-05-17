# Soryen AI

Soryen AI is a Stellar Testnet escrow marketplace for cross-border micro-commerce. Buyers pay with XLM into a Soroban smart contract, sellers ship orders, and funds are released, refunded, or dispute-resolved on-chain. The app includes a React/Freighter checkout, seller and order panels, generated contract bindings, a local MCP server for AI-agent product discovery, and public deployment metadata for judges to verify the testnet flow.

## Project Description

Soryen AI helps small merchants sell globally with Stellar escrow payments. A buyer selects a product, signs a Freighter transaction, and locks XLM in a Soroban contract. The seller marks the order as shipped, then the buyer releases funds. If the seller misses the shipping window or a problem appears, the contract supports refunds and admin dispute resolution. The project also includes an MCP server, so AI agents can safely read catalog items, create quotes, build checkout links, and inspect contract metadata without touching private keys.

## Vision

Soryen AI can make global online trade safer for small sellers and buyers who do not know each other. Stellar gives fast, low-cost settlement, while Soroban escrow adds trust to every order. The MCP layer prepares the project for agentic commerce, where AI assistants can compare products, quote totals, and guide checkout while humans keep wallet control. This can expand access to reliable exports, creator shops, disaster-supply purchasing, and micro-retail across borders.

## Testnet Deployment

- Network: Stellar Testnet
- Contract ID: `CAKANMAM3ENMYNUU3YDH5ZISSFQJIJ44MH32P5KAWMNGWOJP3RBLU75E`
- Token: native XLM SAC `CDLZFC3SYJYDZT7K67VZ75HPJVIEUVNIXF47ZG2FB2RMQQVU2HHGCYSC`
- Deploy transaction: [`cf23af5fd1d9a3229466a85ebd8414a22acd40ea2d4367a47f8f4dfc3d0094ff`](https://stellar.expert/explorer/testnet/tx/cf23af5fd1d9a3229466a85ebd8414a22acd40ea2d4367a47f8f4dfc3d0094ff)
- Demo release transaction: [`de1fa6b5429d336f0f0e8a35cd80addcd5dc07170a8695c9dc985124e9467f1b`](https://stellar.expert/explorer/testnet/tx/de1fa6b5429d336f0f0e8a35cd80addcd5dc07170a8695c9dc985124e9467f1b)

Full deployment metadata is stored in [`deployments/testnet.json`](deployments/testnet.json).

## Key Features

- Soroban escrow contract with `init`, `create_listing`, `update_listing`, `buy`, `mark_shipped`, `release`, `cancel_overdue`, `open_dispute`, `resolve_dispute`, and read functions.
- Token-agnostic payment design, defaulting to native XLM on Testnet for reliable faucet demos.
- Freighter-ready React checkout with marketplace, order state, seller actions, admin dispute surface, and live deployment status.
- MCP server tools: `soryen_catalog`, `soryen_quote`, `soryen_checkout_link`, `soryen_order_status`, `soryen_contract_info`, and `soryen_demo_steps`.
- AI instruction files for Stellar/Freighter/Soroban workflows in `AGENTS.md`, `.github/copilot-instructions.md`, and `docs/AI_SETUP.md`.

## Development Plan

1. Build the Soroban escrow contract with authenticated buyer, seller, and admin flows.
2. Add Rust tests for escrow release, overdue refund, dispute split, invalid states, and authorization.
3. Generate TypeScript contract bindings and shared quote/deployment helpers.
4. Build the React/Freighter web app and local MCP server.
5. Deploy to Stellar Testnet, record transaction hashes, and publish the repository.

## Install And Run

Requirements:

- Node.js 20.19+ or 22.12+
- pnpm 10+
- Rust 1.91+
- Stellar CLI 26+
- Freighter wallet on Stellar Testnet

```bash
pnpm install
pnpm test
pnpm contract:build
pnpm deploy:testnet
pnpm dev
```

Open `http://127.0.0.1:5173`.

Run the MCP server:

```bash
pnpm --filter @soryen/mcp dev
```

## License

MIT
