# Soryen AI Demo Script

1. Open the app and connect Freighter on Stellar Testnet.
2. Select `Solar Field Kit` in the marketplace.
3. Review the quote: subtotal, escrow fee, and total XLM.
4. Buy with Freighter. The contract locks buyer funds in escrow.
5. Use the order panel to show seller shipment and buyer release states.
6. Open the MCP server and call:

```bash
pnpm --filter @soryen/mcp dev
```

Demo tool calls to show in an MCP client:

- `soryen_catalog`
- `soryen_quote` with `{ "listingId": 1, "quantity": 2 }`
- `soryen_checkout_link` with `{ "listingId": 1, "quantity": 1 }`
- `soryen_contract_info`

7. Show `deployments/testnet.json` for the contract id and transaction hashes.
