import { describe, expect, it } from "vitest";
import {
  soryenCatalog,
  soryenCheckoutLink,
  soryenContractInfo,
  soryenOrderStatus,
  soryenQuote
} from "./soryen-tools";

describe("Soryen AI MCP tools", () => {
  it("returns active catalog listings", () => {
    expect(soryenCatalog()).toHaveLength(3);
    expect(soryenCatalog("Energy")[0]?.title).toBe("Solar Field Kit");
  });

  it("quotes a listing with escrow fees", () => {
    const quote = soryenQuote(1, 2);
    expect(quote.totalXlm).toBe("37.925");
  });

  it("creates checkout links", () => {
    expect(soryenCheckoutLink(2, 3).checkoutUrl).toBe("/checkout?listing=2&quantity=3");
  });

  it("reads order status", () => {
    expect(soryenOrderStatus(1).status).toBe("Shipped");
  });

  it("returns contract info even before deployment", () => {
    expect(soryenContractInfo().network).toBe("testnet");
  });
});
