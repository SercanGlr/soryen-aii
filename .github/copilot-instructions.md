# Soryen AI Coding Instructions

Use Stellar Testnet and Soroban protocol 26-compatible tooling. Keep the project token-agnostic, but default demos to the native XLM Stellar Asset Contract for reliable faucet funding.

Smart contract work lives in `contracts/soryen_escrow`. Preserve the public function names in the README and tests. Any state-changing function must require the relevant actor authorization and bump TTL for touched storage.

Frontend work lives in `apps/web`. Use Freighter object return shapes, show Testnet/contract status, and keep the UI operational rather than marketing-heavy.

MCP work lives in `apps/mcp`. Tools may read public demo/deployment data only. Do not add private-key handling, signing, or secret storage to MCP tools.
