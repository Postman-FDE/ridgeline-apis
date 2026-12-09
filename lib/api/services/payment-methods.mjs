// payment-methods: saved payment methods per player (cardholder, billing address, receipt contact, card last 4).
// Owner: Team Payments. Fictional sandbox data: no real card or person. Only the last 4 digits are ever stored.
import { HttpError, required } from '../http.mjs';

const forPlayer = (state, player_id) => {
  if (!state.players[player_id]) throw new HttpError(404, 'player_not_found', `Unknown player ${player_id}.`);
  return Object.values(state.payment_methods).filter((m) => m.player_id === player_id);
};

export default {
  routes: [
    {
      method: 'POST', path: '/v1/payment-methods/list',
      handler: ({ state, body }) => {
        required(body, ['player_id']);
        return { player_id: body.player_id, payment_methods: forPlayer(state, body.player_id) };
      },
    },
    {
      method: 'POST', path: '/v1/payment-methods/add', mutates: true,
      handler: ({ state, body }) => {
        required(body, ['player_id', 'cardholder_name', 'card_last4', 'card_expiry', 'billing_address', 'receipt_email']);
        forPlayer(state, body.player_id);
        if (!/^\d{4}$/.test(String(body.card_last4))) throw new HttpError(400, 'invalid_card', '`card_last4` must be exactly four digits. Never send a full card number.');
        const id = `PM-${String(Object.keys(state.payment_methods).length + 1).padStart(4, '0')}`;
        const m = { payment_method_id: id, player_id: body.player_id, cardholder_name: body.cardholder_name, card_last4: String(body.card_last4), card_expiry: body.card_expiry, billing_address: body.billing_address, receipt_email: body.receipt_email, billing_phone: body.billing_phone ?? null };
        state.payment_methods[id] = m;
        return { status: 201, body: m };
      },
    },
  ],
};
