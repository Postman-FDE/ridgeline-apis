// Seed data for the sandbox. Fictional league, teams and players. Amounts are integer minor units (cents).
export const seed = () => ({
  players: {
    'P-1001': { state: 'NJ', status: 'active', daily_wager_limit_minor: 50000, wagered_today_minor: 0 },
    'P-1002': { state: 'PA', status: 'active', daily_wager_limit_minor: 5000, wagered_today_minor: 3000 },
    'P-1003': { state: 'MI', status: 'self_excluded', self_excluded_until: '2027-06-30', daily_wager_limit_minor: 50000, wagered_today_minor: 0 },
    'P-1004': { state: 'NY', status: 'active', daily_wager_limit_minor: 25000, wagered_today_minor: 0 },
    'P-1005': { state: 'NJ', status: 'cool_off', cool_off_until: '2026-12-31T00:00:00Z', daily_wager_limit_minor: 25000, wagered_today_minor: 0 },
  },
  // Fictional personal data (example.com addresses, 555-01xx phone numbers). Served by player-profiles.
  profiles: {
    'P-1001': { first_name: 'Avery', last_name: 'Marlowe', email: 'avery.marlowe@example.com', phone: '+1-201-555-0101', date_of_birth: '1988-03-14', ssn_last4: '4417', address: { line1: '12 Harbor Row', line2: 'Apt 4B', city: 'Newark', state: 'NJ', postal_code: '07102' } },
    'P-1002': { first_name: 'Jordan', last_name: 'Kessler', email: 'jordan.kessler@example.com', phone: '+1-215-555-0102', date_of_birth: '1991-11-02', ssn_last4: '2290', address: { line1: '801 Summit Ave', line2: null, city: 'Philadelphia', state: 'PA', postal_code: '19103' } },
    'P-1003': { first_name: 'Riley', last_name: 'Okafor', email: 'riley.okafor@example.com', phone: '+1-313-555-0103', date_of_birth: '1979-07-29', ssn_last4: '8836', address: { line1: '55 Lakeshore Dr', line2: null, city: 'Detroit', state: 'MI', postal_code: '48226' } },
    'P-1004': { first_name: 'Casey', last_name: 'Brandt', email: 'casey.brandt@example.com', phone: '+1-212-555-0104', date_of_birth: '1995-01-21', ssn_last4: '1053', address: { line1: '300 Canal St', line2: 'Floor 2', city: 'New York', state: 'NY', postal_code: '10013' } },
    'P-1005': { first_name: 'Morgan', last_name: 'Lindqvist', email: 'morgan.lindqvist@example.com', phone: '+1-973-555-0105', date_of_birth: '1983-09-08', ssn_last4: '6712', address: { line1: '9 Orchard Ln', line2: null, city: 'Montclair', state: 'NJ', postal_code: '07042' } },
  },
  deletion_requests: {},
  // Fictional saved payment methods (last 4 only). Served by payment-methods.
  payment_methods: {
    'PM-0001': { payment_method_id: 'PM-0001', player_id: 'P-1001', cardholder_name: 'Avery Marlowe', card_last4: '4242', card_expiry: '09/29', billing_address: { line1: '12 Harbor Row', city: 'Newark', state: 'NJ', postal_code: '07102' }, receipt_email: 'avery.marlowe@example.com', billing_phone: '+1-201-555-0101' },
    'PM-0002': { payment_method_id: 'PM-0002', player_id: 'P-1002', cardholder_name: 'Jordan Kessler', card_last4: '1881', card_expiry: '03/28', billing_address: { line1: '801 Summit Ave', city: 'Philadelphia', state: 'PA', postal_code: '19103' }, receipt_email: 'jordan.kessler@example.com', billing_phone: null },
  },
  // Product availability by state (illustrative only).
  jurisdictions: {
    NJ: { sportsbook: true, casino: true },
    PA: { sportsbook: true, casino: true },
    MI: { sportsbook: true, casino: true },
    NY: { sportsbook: true, casino: false },
  },
  wallets: {
    'P-1001': { cash_minor: 25000, bonus_minor: 0, rewards_minor: 1200 },
    'P-1002': { cash_minor: 4000, bonus_minor: 500, rewards_minor: 300 },
    'P-1003': { cash_minor: 10000, bonus_minor: 0, rewards_minor: 0 },
    'P-1004': { cash_minor: 15000, bonus_minor: 0, rewards_minor: 800 },
    'P-1005': { cash_minor: 6000, bonus_minor: 0, rewards_minor: 150 },
  },
  events: [{ event_id: 'EVT-FINAL-2026', name: 'Championship Final: Harbor Hawks vs. Summit Bears', starts_at: '2026-10-25T00:30:00Z', league: 'Sandbox League' }],
  markets: [
    {
      market_id: 'MKT-ML-001', event_id: 'EVT-FINAL-2026', type: 'moneyline', name: 'Moneyline',
      outcomes: [
        { outcome_id: 'OUT-HAWKS', name: 'Harbor Hawks', american_odds: -130, decimal_odds: 1.77 },
        { outcome_id: 'OUT-BEARS', name: 'Summit Bears', american_odds: 110, decimal_odds: 2.1 },
      ],
    },
    {
      market_id: 'MKT-TOT-001', event_id: 'EVT-FINAL-2026', type: 'total', name: 'Total Points 47.5',
      outcomes: [
        { outcome_id: 'OUT-OVER', name: 'Over 47.5', american_odds: -110, decimal_odds: 1.91 },
        { outcome_id: 'OUT-UNDER', name: 'Under 47.5', american_odds: -110, decimal_odds: 1.91 },
      ],
    },
  ],
  boosts: {},
  claims: {},
  bets: {},
  credited: {},
  seq: 0,
});
