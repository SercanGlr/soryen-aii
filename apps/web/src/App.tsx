import {
  AlertTriangle,
  Bot,
  CheckCircle2,
  CircleDollarSign,
  Clock3,
  ExternalLink,
  Gavel,
  PackageCheck,
  PlugZap,
  RefreshCcw,
  ShieldCheck,
  ShoppingCart,
  Sparkles,
  Store,
  Truck
} from "lucide-react";
import { useMemo, useState } from "react";
import {
  demoListings,
  demoOrders,
  makeCheckoutUrl,
  quoteListing,
  stroopsToXlm,
  summarizeAddress,
  type DemoOrder,
  type Listing
} from "@soryen/contract-client";
import { connectFreighter, type FreighterState } from "./lib/freighter";
import { deployment } from "./lib/deployment";
import { invokeSoryen } from "./lib/stellar";

type Activity = {
  label: string;
  value: string;
  tone: "ok" | "warn" | "muted";
};

const statusTone: Record<DemoOrder["status"], string> = {
  Created: "bg-sky-100 text-sky-900",
  Shipped: "bg-amber-100 text-amber-900",
  Released: "bg-emerald-100 text-emerald-900",
  Refunded: "bg-zinc-100 text-zinc-900",
  Disputed: "bg-rose-100 text-rose-900",
  Resolved: "bg-violet-100 text-violet-900"
};

function isTestnetWallet(wallet: FreighterState | null) {
  if (!wallet) return false;
  return wallet.networkPassphrase === deployment.networkPassphrase;
}

function App() {
  const [wallet, setWallet] = useState<FreighterState | null>(null);
  const [selected, setSelected] = useState<Listing>(demoListings[0]);
  const [quantity, setQuantity] = useState(1);
  const [orders, setOrders] = useState(demoOrders);
  const [activity, setActivity] = useState<Activity[]>([
    {
      label: "Contract",
      value: deployment.contractId ? "Testnet deployment loaded" : "Awaiting deployment",
      tone: deployment.contractId ? "ok" : "warn"
    },
    { label: "MCP", value: "Catalog tools ready", tone: "ok" },
    { label: "Escrow", value: "Fee split set to 2.5%", tone: "muted" }
  ]);
  const [busy, setBusy] = useState<string>("");
  const quote = useMemo(
    () => quoteListing(selected, quantity, deployment.feeBps || 250),
    [quantity, selected]
  );

  async function connect() {
    setBusy("wallet");
    const next = await connectFreighter();
    setWallet(next);
    setActivity((items) => [
      {
        label: "Freighter",
        value: next.address ? `Connected ${summarizeAddress(next.address)}` : next.error || "Unavailable",
        tone: next.address ? "ok" : "warn"
      },
      ...items
    ]);
    setBusy("");
  }

  async function runBuy() {
    if (!wallet?.address || !deployment.contractId) {
      setActivity((items) => [
        {
          label: "Checkout",
          value: !wallet?.address ? "Connect Freighter first" : "Deploy contract first",
          tone: "warn"
        },
        ...items
      ]);
      return;
    }
    setBusy("buy");
    try {
      const result = await invokeSoryen({
        contractId: deployment.contractId,
        rpcUrl: deployment.rpcUrl,
        networkPassphrase: deployment.networkPassphrase,
        sourceAddress: wallet.address,
        method: "buy",
        args: [selected.id, wallet.address, quantity]
      });
      const order: DemoOrder = {
        id: orders.length + 1,
        listingId: selected.id,
        buyer: summarizeAddress(wallet.address),
        seller: selected.seller,
        amountStroops: quote.subtotalStroops,
        feeStroops: quote.feeStroops,
        status: "Created",
        createdAt: new Date().toISOString()
      };
      setOrders((items) => [order, ...items]);
      setActivity((items) => [
        { label: "Transaction", value: result.hash, tone: "ok" },
        { label: "Checkout", value: `${quantity} item escrowed`, tone: "ok" },
        ...items
      ]);
    } catch (error) {
      setActivity((items) => [
        {
          label: "Checkout",
          value: error instanceof Error ? error.message : "Transaction failed",
          tone: "warn"
        },
        ...items
      ]);
    } finally {
      setBusy("");
    }
  }

  function markLocalStatus(orderId: number, status: DemoOrder["status"]) {
    setOrders((items) =>
      items.map((order) =>
        order.id === orderId
          ? {
              ...order,
              status,
              deliveryUri:
                status === "Shipped" ? "tracking://soryen-local-demo" : order.deliveryUri
            }
          : order
      )
    );
    setActivity((items) => [
      { label: `Order #${orderId}`, value: status, tone: status === "Disputed" ? "warn" : "ok" },
      ...items
    ]);
  }

  const totalEscrowed = orders.reduce((sum, order) => sum + order.amountStroops, 0n);
  const disputed = orders.filter((order) => order.status === "Disputed").length;
  const readyForRelease = orders.filter((order) => order.status === "Shipped").length;

  return (
    <main className="min-h-screen bg-[#f7faf8] text-ink">
      <header className="border-b border-black/10 bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-4">
          <div className="flex items-center gap-3">
            <img src="/brand/soryen-mark.svg" alt="Soryen AI" className="h-12 w-12" />
            <div>
              <h1 className="text-xl font-semibold leading-tight">Soryen AI</h1>
              <p className="text-sm text-black/60">Stellar Testnet escrow commerce</p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full border border-black/10 px-3 py-2 text-sm">
              {deployment.contractId ? summarizeAddress(deployment.contractId) : "No contract id"}
            </span>
            <button className="btn btn-dark" onClick={connect} disabled={busy === "wallet"}>
              <PlugZap size={18} />
              {wallet?.address ? summarizeAddress(wallet.address) : "Connect Freighter"}
            </button>
          </div>
        </div>
      </header>

      <section className="mx-auto grid max-w-7xl gap-5 px-5 py-5 lg:grid-cols-[1.45fr_0.95fr]">
        <div className="grid gap-5">
          <div className="visual-band">
            <img src="/brand/soryen-city.svg" alt="" className="visual-band__image" />
            <div className="visual-band__copy">
              <div className="inline-flex items-center gap-2 rounded-full bg-white/80 px-3 py-2 text-sm font-medium">
                <Sparkles size={16} />
                Agent-ready checkout
              </div>
              <div className="mt-4 grid grid-cols-3 gap-3">
                <Metric label="Escrowed" value={`${stroopsToXlm(totalEscrowed)} XLM`} icon={ShieldCheck} />
                <Metric label="Ready" value={String(readyForRelease)} icon={PackageCheck} />
                <Metric label="Disputes" value={String(disputed)} icon={Gavel} />
              </div>
            </div>
          </div>

          <section className="panel">
            <div className="section-title">
              <Store size={20} />
              <h2>Marketplace</h2>
            </div>
            <div className="listing-grid">
              {demoListings.map((listing) => (
                <button
                  key={listing.id}
                  className={`listing-card ${selected.id === listing.id ? "is-selected" : ""}`}
                  onClick={() => setSelected(listing)}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wide text-black/50">
                        {listing.category} / {listing.origin}
                      </p>
                      <h3>{listing.title}</h3>
                    </div>
                    <span className="pill">{listing.inventory} left</span>
                  </div>
                  <p className="mt-3 text-sm text-black/65">{listing.impact}</p>
                  <div className="mt-4 flex items-center justify-between text-sm">
                    <span className="font-semibold">{stroopsToXlm(listing.priceStroops)} XLM</span>
                    <span className="text-black/55">{listing.etaDays} day ETA</span>
                  </div>
                </button>
              ))}
            </div>
          </section>

          <section className="panel">
            <div className="section-title">
              <Truck size={20} />
              <h2>Orders</h2>
            </div>
            <div className="order-table">
              {orders.map((order) => (
                <div key={order.id} className="order-row">
                  <div>
                    <p className="font-semibold">Order #{order.id}</p>
                    <p className="text-sm text-black/55">
                      Listing #{order.listingId} / {stroopsToXlm(order.amountStroops)} XLM
                    </p>
                  </div>
                  <span className={`status ${statusTone[order.status]}`}>{order.status}</span>
                  <div className="row-actions">
                    <button className="icon-btn" onClick={() => markLocalStatus(order.id, "Shipped")} title="Mark shipped">
                      <Truck size={17} />
                    </button>
                    <button className="icon-btn" onClick={() => markLocalStatus(order.id, "Released")} title="Release escrow">
                      <CheckCircle2 size={17} />
                    </button>
                    <button className="icon-btn" onClick={() => markLocalStatus(order.id, "Disputed")} title="Open dispute">
                      <Gavel size={17} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        <aside className="grid content-start gap-5">
          <section className="panel checkout-panel">
            <div className="section-title">
              <ShoppingCart size={20} />
              <h2>Escrow Checkout</h2>
            </div>
            <div className="checkout-product">
              <div>
                <p className="text-sm text-black/55">{selected.category}</p>
                <h3>{selected.title}</h3>
              </div>
              <span className="pill">{selected.origin}</span>
            </div>
            <label className="field">
              <span>Quantity</span>
              <input
                type="number"
                min={1}
                max={selected.inventory}
                value={quantity}
                onChange={(event) =>
                  setQuantity(Math.min(selected.inventory, Math.max(1, Number(event.target.value))))
                }
              />
            </label>
            <div className="quote-box">
              <QuoteLine label="Subtotal" value={`${stroopsToXlm(quote.subtotalStroops)} XLM`} />
              <QuoteLine label="Escrow fee" value={`${stroopsToXlm(quote.feeStroops)} XLM`} />
              <QuoteLine label="Total" value={`${quote.totalXlm} XLM`} strong />
            </div>
            <button className="btn btn-dark w-full" onClick={runBuy} disabled={busy === "buy"}>
              <CircleDollarSign size={18} />
              {busy === "buy" ? "Signing..." : "Buy With Freighter"}
            </button>
            <div className="checkout-link">
              <span>{makeCheckoutUrl(selected.id, quantity)}</span>
              <ExternalLink size={15} />
            </div>
          </section>

          <section className="panel">
            <div className="section-title">
              <Bot size={20} />
              <h2>Agent MCP</h2>
            </div>
            <div className="tool-list">
              {[
                "soryen_catalog",
                "soryen_quote",
                "soryen_checkout_link",
                "soryen_order_status",
                "soryen_contract_info",
                "soryen_demo_steps"
              ].map((tool) => (
                <div key={tool} className="tool-row">
                  <span>{tool}</span>
                  <CheckCircle2 size={16} />
                </div>
              ))}
            </div>
          </section>

          <section className="panel">
            <div className="section-title">
              <Clock3 size={20} />
              <h2>Live Status</h2>
              <button className="icon-btn ml-auto" onClick={() => setActivity((items) => [...items])} title="Refresh">
                <RefreshCcw size={16} />
              </button>
            </div>
            <div className="status-list">
              {!isTestnetWallet(wallet) && wallet?.address ? (
                <div className="notice">
                  <AlertTriangle size={17} />
                  <span>Switch Freighter to Stellar Testnet</span>
                </div>
              ) : null}
              {activity.slice(0, 7).map((item, index) => (
                <div key={`${item.label}-${index}`} className={`activity activity-${item.tone}`}>
                  <span>{item.label}</span>
                  <strong>{item.value}</strong>
                </div>
              ))}
            </div>
          </section>
        </aside>
      </section>
    </main>
  );
}

function Metric({
  label,
  value,
  icon: Icon
}: {
  label: string;
  value: string;
  icon: typeof ShieldCheck;
}) {
  return (
    <div className="metric">
      <Icon size={18} />
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

function QuoteLine({ label, value, strong = false }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className={`quote-line ${strong ? "quote-line-strong" : ""}`}>
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

export default App;
