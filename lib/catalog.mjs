// Single source of truth for the Ridgeline API estate: services, owners, endpoints, schemas, examples.
// scripts/build-postman.mjs and the docs page turn this into OpenAPI specs, Postman collections, environments,
// and the Passport endpoint/secret map. Edit here, then run: npm run build:postman

const id = { type: 'string' };
const minor = (description) => ({ type: 'integer', minimum: 1, description });
const product = { type: 'string', enum: ['sportsbook', 'casino'] };
const error = {
  type: 'object',
  required: ['error', 'message'],
  properties: { error: { type: 'string' }, message: { type: 'string' } },
};

// Personal-data property. x-pii / x-ccpa-category / x-pii-sensitive are what the CCPA audit tool (pmx) reads,
// so every field that holds personal data is marked here and flows into the generated spec.
const pii = (category, sensitive, extra = {}) => ({ type: 'string', 'x-pii': true, 'x-ccpa-category': category, 'x-pii-sensitive': sensitive, ...extra });
const address = {
  type: 'object',
  properties: {
    line1: pii('identifiers', false),
    line2: pii('identifiers', false, { nullable: true }),
    city: pii('identifiers', false),
    state: pii('identifiers', false, { description: 'Two-letter US state.' }),
    postal_code: pii('identifiers', false),
  },
};
const profile = {
  type: 'object',
  required: ['player_id', 'first_name', 'last_name', 'email', 'phone', 'date_of_birth', 'ssn_last4', 'address'],
  properties: {
    player_id: id,
    first_name: pii('identifiers', false),
    last_name: pii('identifiers', false),
    email: pii('identifiers', false, { format: 'email' }),
    phone: pii('identifiers', false),
    date_of_birth: pii('characteristics', false, { format: 'date' }),
    ssn_last4: pii('government-id', true, { description: 'Last four digits of the Social Security number.' }),
    address,
  },
};

const paymentAddress = {
  type: 'object',
  required: ['line1', 'city', 'state', 'postal_code'],
  // x-pii on city, postal_code and the address object: from the reviewed pmx run (pmx export, review, annotate).
  properties: { line1: { type: 'string' }, city: pii('identifiers', false), state: { type: 'string' }, postal_code: pii('identifiers', false) },
};
const paymentBillingAddress = { ...paymentAddress, 'x-pii': true, 'x-ccpa-category': 'identifiers', 'x-pii-sensitive': false };
const paymentMethod = {
  type: 'object',
  required: ['payment_method_id', 'player_id', 'cardholder_name', 'card_last4', 'card_expiry', 'billing_address', 'receipt_email'],
  properties: {
    payment_method_id: id, player_id: id, cardholder_name: { type: 'string' }, card_last4: { type: 'string' }, card_expiry: pii('financial', true),
    billing_address: paymentBillingAddress, receipt_email: pii('identifiers', false, { format: 'email' }), billing_phone: pii('identifiers', false, { nullable: true }),
  },
};

export const services = [
  {
    name: 'markets',
    title: 'Markets API',
    owner: 'Team Trading',
    secretRef: 'RIDGELINE_MARKETS_KEY',
    description: 'Events and odds for the sportsbook. Read-only.',
    endpoints: [
      { method: 'GET', path: '/v1/events', summary: 'List events', response: { type: 'object', properties: { events: { type: 'array', items: { type: 'object' } } } } },
      {
        method: 'GET', path: '/v1/markets', summary: 'List markets with odds for an event',
        query: [{ name: 'event_id', example: 'EVT-FINAL-2026', description: 'Filter by event.' }],
        response: { type: 'object', properties: { markets: { type: 'array', items: { type: 'object' } } } },
      },
    ],
  },
  {
    name: 'wallet',
    title: 'Wallet API',
    owner: 'Team Payments',
    secretRef: 'RIDGELINE_WALLET_KEY',
    description: 'Player balances (cash, bonus, rewards) and rewards credits. All amounts are integer minor units (cents).',
    endpoints: [
      {
        method: 'POST', path: '/v1/wallet/balance', summary: 'Get a player balance',
        request: { type: 'object', required: ['player_id'], properties: { player_id: id } },
        example: { player_id: 'P-1001' },
      },
      {
        method: 'POST', path: '/v1/wallet/rewards/credit', summary: 'Credit rewards to a player (idempotent)',
        request: { type: 'object', required: ['player_id', 'amount_minor', 'reason', 'idempotency_key'], properties: { player_id: id, amount_minor: minor('Rewards credit in cents.'), reason: { type: 'string' }, idempotency_key: { type: 'string' } } },
        example: { player_id: 'P-1001', amount_minor: 100, reason: 'Championship Rewards Boost', idempotency_key: 'demo-credit-001' },
      },
    ],
  },
  {
    name: 'promotions',
    title: 'Promotions API',
    owner: 'Team Promotions',
    secretRef: 'RIDGELINE_PROMOTIONS_KEY',
    description:
      'Boosts and claims. **Promotions does not check responsible-gaming eligibility.** Callers MUST call player-limits `POST /v1/eligibility/check` (and honor `may_receive_promotions`) and geo-compliance before offering or claiming a boost.',
    endpoints: [
      { method: 'GET', path: '/v1/boosts', summary: 'List boosts' },
      {
        method: 'POST', path: '/v1/boosts', summary: 'Create a boost',
        request: {
          type: 'object', required: ['name', 'market_id', 'profit_boost_pct', 'rewards_back_pct', 'products'],
          properties: { name: { type: 'string' }, market_id: id, profit_boost_pct: { type: 'integer' }, rewards_back_pct: { type: 'integer' }, products: { type: 'array', items: product } },
        },
        example: { name: 'Championship Rewards Boost', market_id: 'MKT-ML-001', profit_boost_pct: 25, rewards_back_pct: 10, products: ['sportsbook', 'casino'] },
        capture: { boost_id: 'boost_id' },
      },
      {
        method: 'POST', path: '/v1/boosts/claim', summary: 'Claim a boost for a player (caller must check eligibility first)',
        request: { type: 'object', required: ['boost_id', 'player_id'], properties: { boost_id: id, player_id: id } },
        example: { boost_id: '{{boost_id}}', player_id: 'P-1001' },
      },
      {
        method: 'GET', path: '/v1/boosts/claims', summary: 'List claims for a boost',
        query: [{ name: 'boost_id', example: '{{boost_id}}', description: 'Filter by boost.' }],
      },
    ],
  },
  {
    name: 'player-limits',
    title: 'Player Limits API',
    owner: 'Team Responsible Gaming',
    secretRef: 'RIDGELINE_PLAYER_LIMITS_KEY',
    description:
      'Responsible-gaming eligibility: self-exclusion, cool-off and daily wager limits. **The single source of truth for player protection. Never reimplement this logic in a caller.** Self-excluded and cool-off players must not receive promotional offers (`may_receive_promotions: false`).',
    endpoints: [
      {
        method: 'POST', path: '/v1/eligibility/check', summary: 'Check whether a player may wager / receive promotions',
        request: { type: 'object', required: ['player_id', 'product'], properties: { player_id: id, product, amount_minor: minor('Optional wager amount in cents.') } },
        example: { player_id: 'P-1003', product: 'sportsbook', amount_minor: 1000 },
        response: {
          type: 'object', required: ['player_id', 'eligible', 'reasons', 'may_receive_promotions'],
          properties: {
            player_id: id, product, eligible: { type: 'boolean' },
            reasons: { type: 'array', items: { type: 'string', enum: ['SELF_EXCLUDED', 'COOL_OFF', 'DAILY_WAGER_LIMIT'] } },
            may_receive_promotions: { type: 'boolean' }, remaining_daily_wager_minor: { type: 'integer' }, checked_at: { type: 'string', format: 'date-time' },
          },
        },
      },
      {
        method: 'POST', path: '/v1/limits', summary: 'Get a player\'s limits and status',
        request: { type: 'object', required: ['player_id'], properties: { player_id: id } },
        example: { player_id: 'P-1002' },
      },
    ],
  },
  {
    name: 'bets',
    title: 'Bets API',
    owner: 'Team Bet Platform',
    secretRef: 'RIDGELINE_BETS_KEY',
    version: '2.0.0',
    description:
      'Bet placement. **v2 (2026-07): `stake` (decimal dollars) was removed and replaced by `stake_minor` (integer cents).** Requests containing `stake` are rejected. Bets re-checks eligibility and location at placement as a safety net; it does not replace checking before an offer.',
    endpoints: [
      {
        method: 'POST', path: '/v1/bets', summary: 'Place a bet',
        request: {
          type: 'object', required: ['player_id', 'selections', 'stake_minor'], additionalProperties: false,
          properties: {
            player_id: id, product,
            selections: { type: 'array', minItems: 1, items: { type: 'object', required: ['market_id', 'outcome_id'], properties: { market_id: id, outcome_id: id } } },
            stake_minor: minor('Stake in cents. 1000 = $10.00.'),
            boost_id: id,
          },
        },
        example: { player_id: 'P-1001', selections: [{ market_id: 'MKT-ML-001', outcome_id: 'OUT-HAWKS' }], stake_minor: 1000 },
        response: {
          type: 'object', required: ['bet_id', 'status', 'stake_minor', 'potential_payout_minor', 'rewards_earned_minor'],
          properties: {
            bet_id: id, player_id: id, status: { type: 'string', enum: ['accepted'] }, product,
            stake_minor: { type: 'integer' }, potential_payout_minor: { type: 'integer' }, boost_id: { type: 'string', nullable: true },
            rewards_earned_minor: { type: 'integer' }, placed_at: { type: 'string', format: 'date-time' },
          },
        },
      },
      {
        method: 'GET', path: '/v1/bets', summary: 'List bets',
        query: [{ name: 'player_id', example: 'P-1001', description: 'Filter by player.' }],
      },
    ],
  },
  {
    name: 'geo-compliance',
    title: 'Geo Compliance API',
    owner: 'Team Compliance',
    secretRef: 'RIDGELINE_GEO_COMPLIANCE_KEY',
    description: 'Which products a player may access in their state. Casino is available in NJ, PA and MI only (sandbox data).',
    endpoints: [
      {
        method: 'POST', path: '/v1/location/check', summary: 'Check product availability for a player\'s location',
        request: { type: 'object', required: ['player_id', 'product'], properties: { player_id: id, product } },
        example: { player_id: 'P-1004', product: 'casino' },
      },
    ],
  },
  {
    name: 'player-profiles',
    title: 'Player Profiles API',
    owner: 'Team Player Experience',
    secretRef: 'RIDGELINE_PLAYER_PROFILES_KEY',
    description: 'Personal data for each player: name, email, phone, address, date of birth and SSN last 4. Every personal-data property is marked `x-pii: true` with an `x-ccpa-category`. Includes a deletion request for the CCPA right to delete. All data is fictional.',
    endpoints: [
      {
        method: 'POST', path: '/v1/profiles/get', summary: 'Get a player\'s profile (personal data)',
        request: { type: 'object', required: ['player_id'], properties: { player_id: id } },
        example: { player_id: 'P-1001' },
        response: profile,
      },
      {
        method: 'POST', path: '/v1/profiles/contact/update', summary: 'Update a player\'s email, phone or address',
        request: { type: 'object', required: ['player_id'], properties: { player_id: id, email: pii('identifiers', false, { format: 'email' }), phone: pii('identifiers', false), address } },
        example: { player_id: 'P-1001', email: 'avery.marlowe@example.com', phone: '+1-201-555-0101' },
        response: profile,
      },
      {
        method: 'POST', path: '/v1/profiles/deletion-request', summary: 'Request deletion of a player\'s personal data (idempotent)',
        request: { type: 'object', required: ['player_id', 'idempotency_key'], properties: { player_id: id, idempotency_key: { type: 'string' } } },
        example: { player_id: 'P-1005', idempotency_key: 'demo-delete-001' },
        response: { type: 'object', required: ['request_id', 'player_id', 'status', 'idempotency_key', 'requested_at'], properties: { request_id: id, player_id: id, status: { type: 'string', enum: ['completed'] }, idempotency_key: id, requested_at: { type: 'string', format: 'date-time' } } },
      },
    ],
  },
  {
    name: 'payment-methods',
    title: 'Payment Methods API',
    owner: 'Team Payments',
    secretRef: 'RIDGELINE_PAYMENT_METHODS_KEY',
    description: 'Saved payment methods per player: cardholder name, card last 4 and expiry, billing address, receipt email and billing phone. Only the last four card digits are ever stored. All data is fictional.',
    endpoints: [
      {
        method: 'POST', path: '/v1/payment-methods/list', summary: 'List a player\'s saved payment methods',
        request: { type: 'object', required: ['player_id'], properties: { player_id: id } },
        example: { player_id: 'P-1001' },
        response: { type: 'object', required: ['player_id', 'payment_methods'], properties: { player_id: id, payment_methods: { type: 'array', items: paymentMethod } } },
      },
      {
        method: 'POST', path: '/v1/payment-methods/add', summary: 'Save a payment method for a player',
        request: {
          type: 'object', required: ['player_id', 'cardholder_name', 'card_last4', 'card_expiry', 'billing_address', 'receipt_email'],
          properties: { player_id: id, cardholder_name: { type: 'string' }, card_last4: { type: 'string' }, card_expiry: pii('financial', true), billing_address: paymentBillingAddress, receipt_email: pii('identifiers', false, { format: 'email' }), billing_phone: pii('identifiers', false) },
        },
        example: { player_id: 'P-1003', cardholder_name: 'Riley Okafor', card_last4: '0005', card_expiry: '12/30', billing_address: { line1: '55 Lakeshore Dr', city: 'Detroit', state: 'MI', postal_code: '48226' }, receipt_email: 'riley.okafor@example.com', billing_phone: '+1-313-555-0103' },
        response: paymentMethod,
      },
    ],
  },
];

export const errorSchema = error;
