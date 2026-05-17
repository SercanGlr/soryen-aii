import { Buffer } from "buffer";
import { Address } from "@stellar/stellar-sdk";
import {
  AssembledTransaction,
  Client as ContractClient,
  ClientOptions as ContractClientOptions,
  MethodOptions,
  Result,
  Spec as ContractSpec,
} from "@stellar/stellar-sdk/contract";
import type {
  u32,
  i32,
  u64,
  i64,
  u128,
  i128,
  u256,
  i256,
  Option,
  Timepoint,
  Duration,
} from "@stellar/stellar-sdk/contract";
export * from "@stellar/stellar-sdk";
export * as contract from "@stellar/stellar-sdk/contract";
export * as rpc from "@stellar/stellar-sdk/rpc";

if (typeof window !== "undefined") {
  //@ts-ignore Buffer exists
  window.Buffer = window.Buffer || Buffer;
}




export const Errors = {
  1: {message:"AlreadyInitialized"},
  2: {message:"NotInitialized"},
  3: {message:"Unauthorized"},
  4: {message:"InvalidFee"},
  5: {message:"InvalidAmount"},
  6: {message:"ListingNotFound"},
  7: {message:"ListingInactive"},
  8: {message:"OutOfStock"},
  9: {message:"OrderNotFound"},
  10: {message:"InvalidStatus"},
  11: {message:"DeadlineNotReached"},
  12: {message:"InvalidSplit"}
}


export interface Order {
  amount: i128;
  buyer: string;
  created_at: u64;
  delivery_uri: string;
  fee: i128;
  id: u64;
  listing_id: u64;
  seller: string;
  ship_deadline: u64;
  shipped_at: u64;
  status: OrderStatus;
}


export interface Stats {
  disputed_orders: u64;
  listing_count: u64;
  order_count: u64;
  released_volume: i128;
  total_volume: i128;
}


export interface Config {
  admin: string;
  fee_bps: u32;
  fee_recipient: string;
  shipping_window_secs: u64;
  token: string;
}

export type DataKey = {tag: "Config", values: void} | {tag: "Stats", values: void} | {tag: "Listing", values: readonly [u64]} | {tag: "Order", values: readonly [u64]};


export interface Listing {
  active: boolean;
  created_at: u64;
  id: u64;
  inventory: u32;
  metadata_uri: string;
  price: i128;
  seller: string;
  title: string;
  updated_at: u64;
}


export type OrderStatus = {tag: "Created", values: void} | {tag: "Shipped", values: void} | {tag: "Released", values: void} | {tag: "Refunded", values: void} | {tag: "Disputed", values: void} | {tag: "Resolved", values: void};









export interface Client {
  /**
   * Construct and simulate a buy transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   */
  buy: ({listing_id, buyer, quantity}: {listing_id: u64, buyer: string, quantity: u32}, options?: MethodOptions) => Promise<AssembledTransaction<Order>>

  /**
   * Construct and simulate a init transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   */
  init: ({admin, token, fee_recipient, fee_bps, shipping_window_secs}: {admin: string, token: string, fee_recipient: string, fee_bps: u32, shipping_window_secs: u64}, options?: MethodOptions) => Promise<AssembledTransaction<Config>>

  /**
   * Construct and simulate a release transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   */
  release: ({order_id, buyer}: {order_id: u64, buyer: string}, options?: MethodOptions) => Promise<AssembledTransaction<Order>>

  /**
   * Construct and simulate a get_order transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   */
  get_order: ({order_id}: {order_id: u64}, options?: MethodOptions) => Promise<AssembledTransaction<Order>>

  /**
   * Construct and simulate a get_stats transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   */
  get_stats: (options?: MethodOptions) => Promise<AssembledTransaction<Stats>>

  /**
   * Construct and simulate a get_config transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   */
  get_config: (options?: MethodOptions) => Promise<AssembledTransaction<Config>>

  /**
   * Construct and simulate a get_listing transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   */
  get_listing: ({listing_id}: {listing_id: u64}, options?: MethodOptions) => Promise<AssembledTransaction<Listing>>

  /**
   * Construct and simulate a mark_shipped transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   */
  mark_shipped: ({order_id, seller, delivery_uri}: {order_id: u64, seller: string, delivery_uri: string}, options?: MethodOptions) => Promise<AssembledTransaction<Order>>

  /**
   * Construct and simulate a open_dispute transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   */
  open_dispute: ({order_id, caller}: {order_id: u64, caller: string}, options?: MethodOptions) => Promise<AssembledTransaction<Order>>

  /**
   * Construct and simulate a cancel_overdue transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   */
  cancel_overdue: ({order_id, buyer}: {order_id: u64, buyer: string}, options?: MethodOptions) => Promise<AssembledTransaction<Order>>

  /**
   * Construct and simulate a create_listing transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   */
  create_listing: ({seller, title, metadata_uri, price, inventory}: {seller: string, title: string, metadata_uri: string, price: i128, inventory: u32}, options?: MethodOptions) => Promise<AssembledTransaction<Listing>>

  /**
   * Construct and simulate a update_listing transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   */
  update_listing: ({listing_id, seller, price, inventory, active, metadata_uri}: {listing_id: u64, seller: string, price: i128, inventory: u32, active: boolean, metadata_uri: string}, options?: MethodOptions) => Promise<AssembledTransaction<Listing>>

  /**
   * Construct and simulate a resolve_dispute transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   */
  resolve_dispute: ({order_id, admin, seller_bps}: {order_id: u64, admin: string, seller_bps: u32}, options?: MethodOptions) => Promise<AssembledTransaction<Order>>

}
export class Client extends ContractClient {
  static async deploy<T = Client>(
    /** Options for initializing a Client as well as for calling a method, with extras specific to deploying. */
    options: MethodOptions &
      Omit<ContractClientOptions, "contractId"> & {
        /** The hash of the Wasm blob, which must already be installed on-chain. */
        wasmHash: Buffer | string;
        /** Salt used to generate the contract's ID. Passed through to {@link Operation.createCustomContract}. Default: random. */
        salt?: Buffer | Uint8Array;
        /** The format used to decode `wasmHash`, if it's provided as a string. */
        format?: "hex" | "base64";
      }
  ): Promise<AssembledTransaction<T>> {
    return ContractClient.deploy(null, options)
  }
  constructor(public readonly options: ContractClientOptions) {
    super(
      new ContractSpec([ "AAAABAAAAAAAAAAAAAAABUVycm9yAAAAAAAADAAAAAAAAAASQWxyZWFkeUluaXRpYWxpemVkAAAAAAABAAAAAAAAAA5Ob3RJbml0aWFsaXplZAAAAAAAAgAAAAAAAAAMVW5hdXRob3JpemVkAAAAAwAAAAAAAAAKSW52YWxpZEZlZQAAAAAABAAAAAAAAAANSW52YWxpZEFtb3VudAAAAAAAAAUAAAAAAAAAD0xpc3RpbmdOb3RGb3VuZAAAAAAGAAAAAAAAAA9MaXN0aW5nSW5hY3RpdmUAAAAABwAAAAAAAAAKT3V0T2ZTdG9jawAAAAAACAAAAAAAAAANT3JkZXJOb3RGb3VuZAAAAAAAAAkAAAAAAAAADUludmFsaWRTdGF0dXMAAAAAAAAKAAAAAAAAABJEZWFkbGluZU5vdFJlYWNoZWQAAAAAAAsAAAAAAAAADEludmFsaWRTcGxpdAAAAAw=",
        "AAAAAQAAAAAAAAAAAAAABU9yZGVyAAAAAAAACwAAAAAAAAAGYW1vdW50AAAAAAALAAAAAAAAAAVidXllcgAAAAAAABMAAAAAAAAACmNyZWF0ZWRfYXQAAAAAAAYAAAAAAAAADGRlbGl2ZXJ5X3VyaQAAABAAAAAAAAAAA2ZlZQAAAAALAAAAAAAAAAJpZAAAAAAABgAAAAAAAAAKbGlzdGluZ19pZAAAAAAABgAAAAAAAAAGc2VsbGVyAAAAAAATAAAAAAAAAA1zaGlwX2RlYWRsaW5lAAAAAAAABgAAAAAAAAAKc2hpcHBlZF9hdAAAAAAABgAAAAAAAAAGc3RhdHVzAAAAAAfQAAAAC09yZGVyU3RhdHVzAA==",
        "AAAAAQAAAAAAAAAAAAAABVN0YXRzAAAAAAAABQAAAAAAAAAPZGlzcHV0ZWRfb3JkZXJzAAAAAAYAAAAAAAAADWxpc3RpbmdfY291bnQAAAAAAAAGAAAAAAAAAAtvcmRlcl9jb3VudAAAAAAGAAAAAAAAAA9yZWxlYXNlZF92b2x1bWUAAAAACwAAAAAAAAAMdG90YWxfdm9sdW1lAAAACw==",
        "AAAAAQAAAAAAAAAAAAAABkNvbmZpZwAAAAAABQAAAAAAAAAFYWRtaW4AAAAAAAATAAAAAAAAAAdmZWVfYnBzAAAAAAQAAAAAAAAADWZlZV9yZWNpcGllbnQAAAAAAAATAAAAAAAAABRzaGlwcGluZ193aW5kb3dfc2VjcwAAAAYAAAAAAAAABXRva2VuAAAAAAAAEw==",
        "AAAAAgAAAAAAAAAAAAAAB0RhdGFLZXkAAAAABAAAAAAAAAAAAAAABkNvbmZpZwAAAAAAAAAAAAAAAAAFU3RhdHMAAAAAAAABAAAAAAAAAAdMaXN0aW5nAAAAAAEAAAAGAAAAAQAAAAAAAAAFT3JkZXIAAAAAAAABAAAABg==",
        "AAAAAQAAAAAAAAAAAAAAB0xpc3RpbmcAAAAACQAAAAAAAAAGYWN0aXZlAAAAAAABAAAAAAAAAApjcmVhdGVkX2F0AAAAAAAGAAAAAAAAAAJpZAAAAAAABgAAAAAAAAAJaW52ZW50b3J5AAAAAAAABAAAAAAAAAAMbWV0YWRhdGFfdXJpAAAAEAAAAAAAAAAFcHJpY2UAAAAAAAALAAAAAAAAAAZzZWxsZXIAAAAAABMAAAAAAAAABXRpdGxlAAAAAAAAEAAAAAAAAAAKdXBkYXRlZF9hdAAAAAAABg==",
        "AAAABQAAAAAAAAAAAAAACUluaXRFdmVudAAAAAAAAAEAAAAEaW5pdAAAAAIAAAAAAAAAB2ZlZV9icHMAAAAABAAAAAAAAAAAAAAAFHNoaXBwaW5nX3dpbmRvd19zZWNzAAAABgAAAAAAAAAB",
        "AAAAAgAAAAAAAAAAAAAAC09yZGVyU3RhdHVzAAAAAAYAAAAAAAAAAAAAAAdDcmVhdGVkAAAAAAAAAAAAAAAAB1NoaXBwZWQAAAAAAAAAAAAAAAAIUmVsZWFzZWQAAAAAAAAAAAAAAAhSZWZ1bmRlZAAAAAAAAAAAAAAACERpc3B1dGVkAAAAAAAAAAAAAAAIUmVzb2x2ZWQ=",
        "AAAABQAAAAAAAAAAAAAADU9yZGVyQnV5RXZlbnQAAAAAAAACAAAABW9yZGVyAAAAAAAAA2J1eQAAAAADAAAAAAAAAAhvcmRlcl9pZAAAAAYAAAAAAAAAAAAAAApsaXN0aW5nX2lkAAAAAAAGAAAAAAAAAAAAAAAGYW1vdW50AAAAAAALAAAAAAAAAAE=",
        "AAAABQAAAAAAAAAAAAAADk9yZGVyU2hpcEV2ZW50AAAAAAACAAAABW9yZGVyAAAAAAAABHNoaXAAAAABAAAAAAAAAAhvcmRlcl9pZAAAAAYAAAAAAAAAAQ==",
        "AAAABQAAAAAAAAAAAAAAEE9yZGVyUmVmdW5kRXZlbnQAAAACAAAABW9yZGVyAAAAAAAABnJlZnVuZAAAAAAAAQAAAAAAAAAIb3JkZXJfaWQAAAAGAAAAAAAAAAE=",
        "AAAABQAAAAAAAAAAAAAAEU9yZGVyRGlzcHV0ZUV2ZW50AAAAAAAAAgAAAAVvcmRlcgAAAAAAAAdkaXNwdXRlAAAAAAEAAAAAAAAACG9yZGVyX2lkAAAABgAAAAAAAAAB",
        "AAAABQAAAAAAAAAAAAAAEU9yZGVyUmVsZWFzZUV2ZW50AAAAAAAAAgAAAAVvcmRlcgAAAAAAAAdyZWxlYXNlAAAAAAEAAAAAAAAACG9yZGVyX2lkAAAABgAAAAAAAAAB",
        "AAAABQAAAAAAAAAAAAAAEU9yZGVyUmVzb2x2ZUV2ZW50AAAAAAAAAgAAAAVvcmRlcgAAAAAAAAdyZXNvbHZlAAAAAAIAAAAAAAAACG9yZGVyX2lkAAAABgAAAAAAAAAAAAAACnNlbGxlcl9icHMAAAAAAAQAAAAAAAAAAQ==",
        "AAAABQAAAAAAAAAAAAAAEkxpc3RpbmdDcmVhdGVFdmVudAAAAAAAAgAAAAdsaXN0aW5nAAAAAAZjcmVhdGUAAAAAAAEAAAAAAAAACmxpc3RpbmdfaWQAAAAAAAYAAAAAAAAAAQ==",
        "AAAABQAAAAAAAAAAAAAAEkxpc3RpbmdVcGRhdGVFdmVudAAAAAAAAgAAAAdsaXN0aW5nAAAAAAZ1cGRhdGUAAAAAAAEAAAAAAAAACmxpc3RpbmdfaWQAAAAAAAYAAAAAAAAAAQ==",
        "AAAAAAAAAAAAAAADYnV5AAAAAAMAAAAAAAAACmxpc3RpbmdfaWQAAAAAAAYAAAAAAAAABWJ1eWVyAAAAAAAAEwAAAAAAAAAIcXVhbnRpdHkAAAAEAAAAAQAAB9AAAAAFT3JkZXIAAAA=",
        "AAAAAAAAAAAAAAAEaW5pdAAAAAUAAAAAAAAABWFkbWluAAAAAAAAEwAAAAAAAAAFdG9rZW4AAAAAAAATAAAAAAAAAA1mZWVfcmVjaXBpZW50AAAAAAAAEwAAAAAAAAAHZmVlX2JwcwAAAAAEAAAAAAAAABRzaGlwcGluZ193aW5kb3dfc2VjcwAAAAYAAAABAAAH0AAAAAZDb25maWcAAA==",
        "AAAAAAAAAAAAAAAHcmVsZWFzZQAAAAACAAAAAAAAAAhvcmRlcl9pZAAAAAYAAAAAAAAABWJ1eWVyAAAAAAAAEwAAAAEAAAfQAAAABU9yZGVyAAAA",
        "AAAAAAAAAAAAAAAJZ2V0X29yZGVyAAAAAAAAAQAAAAAAAAAIb3JkZXJfaWQAAAAGAAAAAQAAB9AAAAAFT3JkZXIAAAA=",
        "AAAAAAAAAAAAAAAJZ2V0X3N0YXRzAAAAAAAAAAAAAAEAAAfQAAAABVN0YXRzAAAA",
        "AAAAAAAAAAAAAAAKZ2V0X2NvbmZpZwAAAAAAAAAAAAEAAAfQAAAABkNvbmZpZwAA",
        "AAAAAAAAAAAAAAALZ2V0X2xpc3RpbmcAAAAAAQAAAAAAAAAKbGlzdGluZ19pZAAAAAAABgAAAAEAAAfQAAAAB0xpc3RpbmcA",
        "AAAAAAAAAAAAAAAMbWFya19zaGlwcGVkAAAAAwAAAAAAAAAIb3JkZXJfaWQAAAAGAAAAAAAAAAZzZWxsZXIAAAAAABMAAAAAAAAADGRlbGl2ZXJ5X3VyaQAAABAAAAABAAAH0AAAAAVPcmRlcgAAAA==",
        "AAAAAAAAAAAAAAAMb3Blbl9kaXNwdXRlAAAAAgAAAAAAAAAIb3JkZXJfaWQAAAAGAAAAAAAAAAZjYWxsZXIAAAAAABMAAAABAAAH0AAAAAVPcmRlcgAAAA==",
        "AAAAAAAAAAAAAAAOY2FuY2VsX292ZXJkdWUAAAAAAAIAAAAAAAAACG9yZGVyX2lkAAAABgAAAAAAAAAFYnV5ZXIAAAAAAAATAAAAAQAAB9AAAAAFT3JkZXIAAAA=",
        "AAAAAAAAAAAAAAAOY3JlYXRlX2xpc3RpbmcAAAAAAAUAAAAAAAAABnNlbGxlcgAAAAAAEwAAAAAAAAAFdGl0bGUAAAAAAAAQAAAAAAAAAAxtZXRhZGF0YV91cmkAAAAQAAAAAAAAAAVwcmljZQAAAAAAAAsAAAAAAAAACWludmVudG9yeQAAAAAAAAQAAAABAAAH0AAAAAdMaXN0aW5nAA==",
        "AAAAAAAAAAAAAAAOdXBkYXRlX2xpc3RpbmcAAAAAAAYAAAAAAAAACmxpc3RpbmdfaWQAAAAAAAYAAAAAAAAABnNlbGxlcgAAAAAAEwAAAAAAAAAFcHJpY2UAAAAAAAALAAAAAAAAAAlpbnZlbnRvcnkAAAAAAAAEAAAAAAAAAAZhY3RpdmUAAAAAAAEAAAAAAAAADG1ldGFkYXRhX3VyaQAAABAAAAABAAAH0AAAAAdMaXN0aW5nAA==",
        "AAAAAAAAAAAAAAAPcmVzb2x2ZV9kaXNwdXRlAAAAAAMAAAAAAAAACG9yZGVyX2lkAAAABgAAAAAAAAAFYWRtaW4AAAAAAAATAAAAAAAAAApzZWxsZXJfYnBzAAAAAAAEAAAAAQAAB9AAAAAFT3JkZXIAAAA=" ]),
      options
    )
  }
  public readonly fromJSON = {
    buy: this.txFromJSON<Order>,
        init: this.txFromJSON<Config>,
        release: this.txFromJSON<Order>,
        get_order: this.txFromJSON<Order>,
        get_stats: this.txFromJSON<Stats>,
        get_config: this.txFromJSON<Config>,
        get_listing: this.txFromJSON<Listing>,
        mark_shipped: this.txFromJSON<Order>,
        open_dispute: this.txFromJSON<Order>,
        cancel_overdue: this.txFromJSON<Order>,
        create_listing: this.txFromJSON<Listing>,
        update_listing: this.txFromJSON<Listing>,
        resolve_dispute: this.txFromJSON<Order>
  }
}