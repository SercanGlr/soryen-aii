#!/usr/bin/env node
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import {
  asToolText,
  soryenCatalog,
  soryenCheckoutLink,
  soryenContractInfo,
  soryenDemoSteps,
  soryenOrderStatus,
  soryenQuote
} from "./soryen-tools.js";

export function createSoryenServer() {
  const server = new McpServer({
    name: "soryen-ai",
    version: "0.1.0"
  });

  server.registerTool(
    "soryen_catalog",
    {
      title: "Soryen AI catalog",
      description: "List Soryen AI demo marketplace inventory.",
      inputSchema: {
        category: z.string().optional()
      }
    },
    async ({ category }) => asToolText(soryenCatalog(category))
  );

  server.registerTool(
    "soryen_quote",
    {
      title: "Soryen AI quote",
      description: "Quote XLM subtotal, escrow fee, and total for a listing.",
      inputSchema: {
        listingId: z.number().int().positive(),
        quantity: z.number().int().positive().default(1)
      }
    },
    async ({ listingId, quantity }) => asToolText(soryenQuote(listingId, quantity))
  );

  server.registerTool(
    "soryen_checkout_link",
    {
      title: "Soryen AI checkout link",
      description: "Create a local checkout URL for an agent-selected listing.",
      inputSchema: {
        listingId: z.number().int().positive(),
        quantity: z.number().int().positive().default(1)
      }
    },
    async ({ listingId, quantity }) => asToolText(soryenCheckoutLink(listingId, quantity))
  );

  server.registerTool(
    "soryen_order_status",
    {
      title: "Soryen AI order status",
      description: "Read local demo order status.",
      inputSchema: {
        orderId: z.number().int().positive()
      }
    },
    async ({ orderId }) => asToolText(soryenOrderStatus(orderId))
  );

  server.registerTool(
    "soryen_contract_info",
    {
      title: "Soryen AI contract info",
      description: "Read Testnet contract, token, and transaction metadata.",
      inputSchema: {}
    },
    async () => asToolText(soryenContractInfo())
  );

  server.registerTool(
    "soryen_demo_steps",
    {
      title: "Soryen AI demo steps",
      description: "Return the canonical hackathon demo flow.",
      inputSchema: {}
    },
    async () => asToolText(soryenDemoSteps())
  );

  return server;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const transport = new StdioServerTransport();
  await createSoryenServer().connect(transport);
}
