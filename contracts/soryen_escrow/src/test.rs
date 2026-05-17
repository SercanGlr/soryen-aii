use super::*;
use soroban_sdk::{
    testutils::{Address as _, Ledger},
    token, String,
};

fn setup() -> (
    Env,
    SoryenEscrowClient<'static>,
    token::StellarAssetClient<'static>,
    Address,
    Address,
    Address,
    Address,
) {
    let env = Env::default();
    env.mock_all_auths();
    env.ledger().set_timestamp(1_700_000_000);

    let admin = Address::generate(&env);
    let seller = Address::generate(&env);
    let buyer = Address::generate(&env);
    let fee_recipient = Address::generate(&env);
    let token_admin = Address::generate(&env);
    let token_contract = env.register_stellar_asset_contract_v2(token_admin.clone());
    let token_id = token_contract.address();
    let token_admin_client = token::StellarAssetClient::new(&env, &token_id);
    token_admin_client.mint(&buyer, &1_000_000_000);

    let contract_id = env.register(SoryenEscrow, ());
    let client = SoryenEscrowClient::new(&env, &contract_id);
    client.init(&admin, &token_id, &fee_recipient, &250, &86_400);

    (
        env,
        client,
        token_admin_client,
        admin,
        seller,
        buyer,
        fee_recipient,
    )
}

fn create_listing(
    env: &Env,
    client: &SoryenEscrowClient,
    seller: &Address,
    price: i128,
    inventory: u32,
) -> Listing {
    client.create_listing(
        seller,
        &String::from_str(env, "Solar Field Kit"),
        &String::from_str(env, "ipfs://soryen/solar-kit"),
        &price,
        &inventory,
    )
}

#[test]
fn create_buy_ship_and_release_transfers_funds() {
    let (env, client, _, _, seller, buyer, fee_recipient) = setup();
    let listing = create_listing(&env, &client, &seller, 100_000_000, 2);
    let order = client.buy(&listing.id, &buyer, &1);
    assert_eq!(order.amount, 100_000_000);
    assert_eq!(order.fee, 2_500_000);
    assert_eq!(order.status, OrderStatus::Created);

    let token_client = token::Client::new(&env, &client.get_config().token);
    assert_eq!(token_client.balance(&client.address), 102_500_000);

    let shipped = client.mark_shipped(
        &order.id,
        &seller,
        &String::from_str(&env, "tracking://stellar-demo-001"),
    );
    assert_eq!(shipped.status, OrderStatus::Shipped);

    let released = client.release(&order.id, &buyer);
    assert_eq!(released.status, OrderStatus::Released);
    assert_eq!(token_client.balance(&seller), 100_000_000);
    assert_eq!(token_client.balance(&fee_recipient), 2_500_000);
    assert_eq!(client.get_stats().released_volume, 100_000_000);
}

#[test]
fn buyer_can_cancel_unshipped_overdue_order() {
    let (env, client, _, _, seller, buyer, _) = setup();
    let listing = create_listing(&env, &client, &seller, 100_000_000, 1);
    let order = client.buy(&listing.id, &buyer, &1);
    env.ledger().set_timestamp(order.ship_deadline + 1);
    let refunded = client.cancel_overdue(&order.id, &buyer);
    assert_eq!(refunded.status, OrderStatus::Refunded);

    let token_client = token::Client::new(&env, &client.get_config().token);
    assert_eq!(token_client.balance(&client.address), 0);
    assert_eq!(token_client.balance(&buyer), 1_000_000_000);
}

#[test]
fn dispute_can_split_escrow_between_buyer_seller_and_platform() {
    let (env, client, _, admin, seller, buyer, fee_recipient) = setup();
    let listing = create_listing(&env, &client, &seller, 100_000_000, 1);
    let order = client.buy(&listing.id, &buyer, &1);
    let disputed = client.open_dispute(&order.id, &buyer);
    assert_eq!(disputed.status, OrderStatus::Disputed);
    assert_eq!(client.get_stats().disputed_orders, 1);

    let resolved = client.resolve_dispute(&order.id, &admin, &6_000);
    assert_eq!(resolved.status, OrderStatus::Resolved);

    let token_client = token::Client::new(&env, &client.get_config().token);
    assert_eq!(token_client.balance(&seller), 60_000_000);
    assert_eq!(token_client.balance(&fee_recipient), 1_500_000);
    assert_eq!(token_client.balance(&buyer), 938_500_000);
}

#[test]
#[should_panic(expected = "Error(Contract, #3)")]
fn non_seller_cannot_update_listing() {
    let (env, client, _, _, seller, _, _) = setup();
    let listing = create_listing(&env, &client, &seller, 100_000_000, 1);
    let other = Address::generate(&env);
    client.update_listing(
        &listing.id,
        &other,
        &90_000_000,
        &1,
        &true,
        &String::from_str(&env, "ipfs://updated"),
    );
}

#[test]
#[should_panic(expected = "Error(Contract, #11)")]
fn cancel_requires_deadline_to_pass() {
    let (env, client, _, _, seller, buyer, _) = setup();
    let listing = create_listing(&env, &client, &seller, 100_000_000, 1);
    let order = client.buy(&listing.id, &buyer, &1);
    client.cancel_overdue(&order.id, &buyer);
}
