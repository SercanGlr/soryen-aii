#![no_std]

use soroban_sdk::{
    contract, contracterror, contractevent, contractimpl, contracttype, panic_with_error, token,
    Address, Env, String,
};

const BUMP_LOW: u32 = 120_960;
const BUMP_HIGH: u32 = 1_209_600;
const MAX_FEE_BPS: u32 = 2_000;
const BPS_DENOMINATOR: i128 = 10_000;

#[contracttype]
#[derive(Clone, Eq, PartialEq)]
pub struct Config {
    pub admin: Address,
    pub token: Address,
    pub fee_recipient: Address,
    pub fee_bps: u32,
    pub shipping_window_secs: u64,
}

#[contracttype]
#[derive(Clone, Eq, PartialEq)]
pub struct Listing {
    pub id: u64,
    pub seller: Address,
    pub title: String,
    pub metadata_uri: String,
    pub price: i128,
    pub inventory: u32,
    pub active: bool,
    pub created_at: u64,
    pub updated_at: u64,
}

#[contracttype]
#[derive(Clone, Copy, Debug, Eq, PartialEq)]
pub enum OrderStatus {
    Created,
    Shipped,
    Released,
    Refunded,
    Disputed,
    Resolved,
}

#[contracttype]
#[derive(Clone, Eq, PartialEq)]
pub struct Order {
    pub id: u64,
    pub listing_id: u64,
    pub buyer: Address,
    pub seller: Address,
    pub amount: i128,
    pub fee: i128,
    pub status: OrderStatus,
    pub created_at: u64,
    pub ship_deadline: u64,
    pub shipped_at: u64,
    pub delivery_uri: String,
}

#[contracttype]
#[derive(Clone, Eq, PartialEq)]
pub struct Stats {
    pub listing_count: u64,
    pub order_count: u64,
    pub total_volume: i128,
    pub released_volume: i128,
    pub disputed_orders: u64,
}

#[contracttype]
#[derive(Clone)]
pub enum DataKey {
    Config,
    Stats,
    Listing(u64),
    Order(u64),
}

#[contracterror]
#[derive(Clone, Copy, Debug, Eq, PartialEq)]
#[repr(u32)]
pub enum Error {
    AlreadyInitialized = 1,
    NotInitialized = 2,
    Unauthorized = 3,
    InvalidFee = 4,
    InvalidAmount = 5,
    ListingNotFound = 6,
    ListingInactive = 7,
    OutOfStock = 8,
    OrderNotFound = 9,
    InvalidStatus = 10,
    DeadlineNotReached = 11,
    InvalidSplit = 12,
}

#[contractevent(topics = ["init"], data_format = "vec")]
pub struct InitEvent {
    pub fee_bps: u32,
    pub shipping_window_secs: u64,
}

#[contractevent(topics = ["listing", "create"], data_format = "vec")]
pub struct ListingCreateEvent {
    pub listing_id: u64,
}

#[contractevent(topics = ["listing", "update"], data_format = "vec")]
pub struct ListingUpdateEvent {
    pub listing_id: u64,
}

#[contractevent(topics = ["order", "buy"], data_format = "vec")]
pub struct OrderBuyEvent {
    pub order_id: u64,
    pub listing_id: u64,
    pub amount: i128,
}

#[contractevent(topics = ["order", "ship"], data_format = "vec")]
pub struct OrderShipEvent {
    pub order_id: u64,
}

#[contractevent(topics = ["order", "release"], data_format = "vec")]
pub struct OrderReleaseEvent {
    pub order_id: u64,
}

#[contractevent(topics = ["order", "refund"], data_format = "vec")]
pub struct OrderRefundEvent {
    pub order_id: u64,
}

#[contractevent(topics = ["order", "dispute"], data_format = "vec")]
pub struct OrderDisputeEvent {
    pub order_id: u64,
}

#[contractevent(topics = ["order", "resolve"], data_format = "vec")]
pub struct OrderResolveEvent {
    pub order_id: u64,
    pub seller_bps: u32,
}

#[contract]
pub struct SoryenEscrow;

#[contractimpl]
impl SoryenEscrow {
    pub fn init(
        env: Env,
        admin: Address,
        token: Address,
        fee_recipient: Address,
        fee_bps: u32,
        shipping_window_secs: u64,
    ) -> Config {
        bump_instance(&env);
        if env.storage().instance().has(&DataKey::Config) {
            panic_with_error!(&env, Error::AlreadyInitialized);
        }
        admin.require_auth();
        if fee_bps > MAX_FEE_BPS {
            panic_with_error!(&env, Error::InvalidFee);
        }
        let config = Config {
            admin,
            token,
            fee_recipient,
            fee_bps,
            shipping_window_secs,
        };
        let stats = Stats {
            listing_count: 0,
            order_count: 0,
            total_volume: 0,
            released_volume: 0,
            disputed_orders: 0,
        };
        env.storage().instance().set(&DataKey::Config, &config);
        env.storage().instance().set(&DataKey::Stats, &stats);
        InitEvent {
            fee_bps: config.fee_bps,
            shipping_window_secs: config.shipping_window_secs,
        }
        .publish(&env);
        config
    }

    pub fn create_listing(
        env: Env,
        seller: Address,
        title: String,
        metadata_uri: String,
        price: i128,
        inventory: u32,
    ) -> Listing {
        bump_instance(&env);
        require_initialized(&env);
        seller.require_auth();
        if price <= 0 {
            panic_with_error!(&env, Error::InvalidAmount);
        }
        if inventory == 0 {
            panic_with_error!(&env, Error::OutOfStock);
        }

        let mut stats = read_stats(&env);
        let id = stats.listing_count + 1;
        let now = env.ledger().timestamp();
        let listing = Listing {
            id,
            seller,
            title,
            metadata_uri,
            price,
            inventory,
            active: true,
            created_at: now,
            updated_at: now,
        };
        stats.listing_count = id;
        write_listing(&env, &listing);
        write_stats(&env, &stats);
        ListingCreateEvent { listing_id: id }.publish(&env);
        listing
    }

    pub fn update_listing(
        env: Env,
        listing_id: u64,
        seller: Address,
        price: i128,
        inventory: u32,
        active: bool,
        metadata_uri: String,
    ) -> Listing {
        bump_instance(&env);
        seller.require_auth();
        if price <= 0 {
            panic_with_error!(&env, Error::InvalidAmount);
        }
        let mut listing = read_listing(&env, listing_id);
        if listing.seller != seller {
            panic_with_error!(&env, Error::Unauthorized);
        }
        listing.price = price;
        listing.inventory = inventory;
        listing.active = active;
        listing.metadata_uri = metadata_uri;
        listing.updated_at = env.ledger().timestamp();
        write_listing(&env, &listing);
        ListingUpdateEvent { listing_id }.publish(&env);
        listing
    }

    pub fn buy(env: Env, listing_id: u64, buyer: Address, quantity: u32) -> Order {
        bump_instance(&env);
        let config = read_config(&env);
        buyer.require_auth();
        if quantity == 0 {
            panic_with_error!(&env, Error::InvalidAmount);
        }
        let mut listing = read_listing(&env, listing_id);
        if !listing.active {
            panic_with_error!(&env, Error::ListingInactive);
        }
        if listing.inventory < quantity {
            panic_with_error!(&env, Error::OutOfStock);
        }

        let amount = listing.price * quantity as i128;
        let fee = amount * config.fee_bps as i128 / BPS_DENOMINATOR;
        let total = amount + fee;
        if total <= 0 {
            panic_with_error!(&env, Error::InvalidAmount);
        }

        token::Client::new(&env, &config.token).transfer(
            &buyer,
            &env.current_contract_address(),
            &total,
        );

        listing.inventory -= quantity;
        listing.updated_at = env.ledger().timestamp();
        if listing.inventory == 0 {
            listing.active = false;
        }
        write_listing(&env, &listing);

        let mut stats = read_stats(&env);
        let id = stats.order_count + 1;
        let now = env.ledger().timestamp();
        let order = Order {
            id,
            listing_id,
            buyer,
            seller: listing.seller.clone(),
            amount,
            fee,
            status: OrderStatus::Created,
            created_at: now,
            ship_deadline: now + config.shipping_window_secs,
            shipped_at: 0,
            delivery_uri: String::from_str(&env, ""),
        };
        stats.order_count = id;
        stats.total_volume += amount;
        write_order(&env, &order);
        write_stats(&env, &stats);
        OrderBuyEvent {
            order_id: id,
            listing_id,
            amount,
        }
        .publish(&env);
        order
    }

    pub fn mark_shipped(env: Env, order_id: u64, seller: Address, delivery_uri: String) -> Order {
        bump_instance(&env);
        seller.require_auth();
        let mut order = read_order(&env, order_id);
        if order.seller != seller {
            panic_with_error!(&env, Error::Unauthorized);
        }
        if order.status != OrderStatus::Created {
            panic_with_error!(&env, Error::InvalidStatus);
        }
        order.status = OrderStatus::Shipped;
        order.shipped_at = env.ledger().timestamp();
        order.delivery_uri = delivery_uri;
        write_order(&env, &order);
        OrderShipEvent { order_id }.publish(&env);
        order
    }

    pub fn release(env: Env, order_id: u64, buyer: Address) -> Order {
        bump_instance(&env);
        let config = read_config(&env);
        buyer.require_auth();
        let mut order = read_order(&env, order_id);
        if order.buyer != buyer {
            panic_with_error!(&env, Error::Unauthorized);
        }
        if order.status != OrderStatus::Shipped {
            panic_with_error!(&env, Error::InvalidStatus);
        }
        transfer_from_escrow(&env, &config.token, &order.seller, order.amount);
        if order.fee > 0 {
            transfer_from_escrow(&env, &config.token, &config.fee_recipient, order.fee);
        }
        order.status = OrderStatus::Released;
        write_order(&env, &order);
        let mut stats = read_stats(&env);
        stats.released_volume += order.amount;
        write_stats(&env, &stats);
        OrderReleaseEvent { order_id }.publish(&env);
        order
    }

    pub fn cancel_overdue(env: Env, order_id: u64, buyer: Address) -> Order {
        bump_instance(&env);
        let config = read_config(&env);
        buyer.require_auth();
        let mut order = read_order(&env, order_id);
        if order.buyer != buyer {
            panic_with_error!(&env, Error::Unauthorized);
        }
        if order.status != OrderStatus::Created {
            panic_with_error!(&env, Error::InvalidStatus);
        }
        if env.ledger().timestamp() <= order.ship_deadline {
            panic_with_error!(&env, Error::DeadlineNotReached);
        }
        transfer_from_escrow(&env, &config.token, &order.buyer, order.amount + order.fee);
        order.status = OrderStatus::Refunded;
        write_order(&env, &order);
        OrderRefundEvent { order_id }.publish(&env);
        order
    }

    pub fn open_dispute(env: Env, order_id: u64, caller: Address) -> Order {
        bump_instance(&env);
        caller.require_auth();
        let mut order = read_order(&env, order_id);
        if caller != order.buyer && caller != order.seller {
            panic_with_error!(&env, Error::Unauthorized);
        }
        if order.status != OrderStatus::Created && order.status != OrderStatus::Shipped {
            panic_with_error!(&env, Error::InvalidStatus);
        }
        order.status = OrderStatus::Disputed;
        write_order(&env, &order);
        let mut stats = read_stats(&env);
        stats.disputed_orders += 1;
        write_stats(&env, &stats);
        OrderDisputeEvent { order_id }.publish(&env);
        order
    }

    pub fn resolve_dispute(env: Env, order_id: u64, admin: Address, seller_bps: u32) -> Order {
        bump_instance(&env);
        let config = read_config(&env);
        admin.require_auth();
        if config.admin != admin {
            panic_with_error!(&env, Error::Unauthorized);
        }
        if seller_bps > 10_000 {
            panic_with_error!(&env, Error::InvalidSplit);
        }
        let mut order = read_order(&env, order_id);
        if order.status != OrderStatus::Disputed {
            panic_with_error!(&env, Error::InvalidStatus);
        }
        let seller_amount = order.amount * seller_bps as i128 / BPS_DENOMINATOR;
        let seller_fee = order.fee * seller_bps as i128 / BPS_DENOMINATOR;
        let buyer_refund = order.amount + order.fee - seller_amount - seller_fee;
        if seller_amount > 0 {
            transfer_from_escrow(&env, &config.token, &order.seller, seller_amount);
        }
        if seller_fee > 0 {
            transfer_from_escrow(&env, &config.token, &config.fee_recipient, seller_fee);
        }
        if buyer_refund > 0 {
            transfer_from_escrow(&env, &config.token, &order.buyer, buyer_refund);
        }
        order.status = OrderStatus::Resolved;
        write_order(&env, &order);
        let mut stats = read_stats(&env);
        stats.released_volume += seller_amount;
        write_stats(&env, &stats);
        OrderResolveEvent {
            order_id,
            seller_bps,
        }
        .publish(&env);
        order
    }

    pub fn get_listing(env: Env, listing_id: u64) -> Listing {
        bump_persistent(&env, &DataKey::Listing(listing_id));
        read_listing(&env, listing_id)
    }

    pub fn get_order(env: Env, order_id: u64) -> Order {
        bump_persistent(&env, &DataKey::Order(order_id));
        read_order(&env, order_id)
    }

    pub fn get_config(env: Env) -> Config {
        bump_instance(&env);
        read_config(&env)
    }

    pub fn get_stats(env: Env) -> Stats {
        bump_instance(&env);
        read_stats(&env)
    }
}

fn require_initialized(env: &Env) {
    if !env.storage().instance().has(&DataKey::Config) {
        panic_with_error!(env, Error::NotInitialized);
    }
}

fn read_config(env: &Env) -> Config {
    env.storage()
        .instance()
        .get(&DataKey::Config)
        .unwrap_or_else(|| panic_with_error!(env, Error::NotInitialized))
}

fn read_stats(env: &Env) -> Stats {
    env.storage()
        .instance()
        .get(&DataKey::Stats)
        .unwrap_or_else(|| panic_with_error!(env, Error::NotInitialized))
}

fn write_stats(env: &Env, stats: &Stats) {
    env.storage().instance().set(&DataKey::Stats, stats);
    bump_instance(env);
}

fn read_listing(env: &Env, listing_id: u64) -> Listing {
    let key = DataKey::Listing(listing_id);
    env.storage()
        .persistent()
        .get(&key)
        .unwrap_or_else(|| panic_with_error!(env, Error::ListingNotFound))
}

fn write_listing(env: &Env, listing: &Listing) {
    let key = DataKey::Listing(listing.id);
    env.storage().persistent().set(&key, listing);
    bump_persistent(env, &key);
}

fn read_order(env: &Env, order_id: u64) -> Order {
    let key = DataKey::Order(order_id);
    env.storage()
        .persistent()
        .get(&key)
        .unwrap_or_else(|| panic_with_error!(env, Error::OrderNotFound))
}

fn write_order(env: &Env, order: &Order) {
    let key = DataKey::Order(order.id);
    env.storage().persistent().set(&key, order);
    bump_persistent(env, &key);
}

fn transfer_from_escrow(env: &Env, token_id: &Address, to: &Address, amount: i128) {
    token::Client::new(env, token_id).transfer(&env.current_contract_address(), to, &amount);
}

fn bump_instance(env: &Env) {
    env.storage().instance().extend_ttl(BUMP_LOW, BUMP_HIGH);
}

fn bump_persistent(env: &Env, key: &DataKey) {
    env.storage().persistent().extend_ttl(key, BUMP_LOW, BUMP_HIGH);
}

#[cfg(test)]
mod test;
