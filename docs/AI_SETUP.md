# AI Setup For Stellar Hackathon Work

Copy these rules into Claude Code, GitHub Copilot, ChatGPT custom instructions, or Gemini before working on Soryen AI.

## Project Context

Soryen AI is a Stellar/Soroban escrow marketplace. Buyers lock XLM in escrow, sellers ship, buyers release funds, and admins resolve disputes by basis-point split. The repo also includes an MCP server for AI-agent-safe product discovery and quoting.

## Fixed Stellar Values

- Network: Testnet
- RPC URL: `https://soroban-testnet.stellar.org`
- Passphrase: `Test SDF Network ; September 2015`
- CLI: `stellar 26.x`
- Contract crate: `contracts/soryen_escrow`
- Default asset: native XLM SAC from `stellar contract asset id --asset native --network testnet`

## Freighter Rules

- `requestAccess`, `getAddress`, `getNetworkDetails`, and `signTransaction` may return objects with fields such as `address`, `networkPassphrase`, `signedTxXdr`, or `error`.
- Always check Freighter is on Testnet before sending transactions.
- Signing belongs in Freighter or CLI identities. Never ask MCP to sign.

## Contract Rules

- `init` is admin-authorized and can run once.
- `buy` transfers `amount + fee` from buyer to the escrow contract.
- `release` transfers principal to seller and fee to the fee recipient.
- `cancel_overdue` refunds buyer only when the seller missed the shipping deadline.
- `resolve_dispute` is admin-only and splits principal plus proportional fee by seller basis points.
- Keep TTL extension calls when changing storage logic.

## Local Commands

```bash
pnpm install
pnpm test
pnpm contract:build
pnpm deploy:testnet
pnpm dev
pnpm --filter @soryen/mcp dev
```
