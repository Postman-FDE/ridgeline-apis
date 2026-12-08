// player-profiles: personal data for each player (name, contact, address, date of birth, SSN last 4).
// Owner: Team Player Experience. Every field here is fictional sandbox data; nothing maps to a real person.
// Includes a CCPA-style deletion request so the privacy-rights path can be tested.
import { HttpError, required } from '../http.mjs';

const getProfile = (state, player_id) => {
  const p = state.profiles[player_id];
  if (!p) throw new HttpError(404, 'player_not_found', `Unknown player ${player_id}.`);
  return p;
};

const ADDRESS_FIELDS = ['line1', 'line2', 'city', 'state', 'postal_code'];

export default {
  routes: [
    {
      method: 'POST', path: '/v1/profiles/get',
      handler: ({ state, body }) => {
        required(body, ['player_id']);
        const p = getProfile(state, body.player_id);
        if (p.deleted_at) throw new HttpError(410, 'profile_deleted', `Profile for ${body.player_id} was deleted on ${p.deleted_at}.`);
        return { player_id: body.player_id, ...p };
      },
    },
    {
      method: 'POST', path: '/v1/profiles/contact/update', mutates: true,
      handler: ({ state, body }) => {
        required(body, ['player_id']);
        const p = getProfile(state, body.player_id);
        if (p.deleted_at) throw new HttpError(410, 'profile_deleted', `Profile for ${body.player_id} was deleted on ${p.deleted_at}.`);
        if (body.email !== undefined) {
          if (typeof body.email !== 'string' || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(body.email)) throw new HttpError(400, 'invalid_email', '`email` must be a valid email address.');
          p.email = body.email;
        }
        if (body.phone !== undefined) p.phone = String(body.phone);
        if (body.address !== undefined) {
          const unknown = Object.keys(body.address).filter((k) => !ADDRESS_FIELDS.includes(k));
          if (unknown.length) throw new HttpError(400, 'invalid_address', `Unknown address field(s): ${unknown.join(', ')}.`, { fields: unknown });
          p.address = { ...p.address, ...body.address };
        }
        return { player_id: body.player_id, ...p };
      },
    },
    {
      method: 'POST', path: '/v1/profiles/deletion-request', mutates: true,
      handler: ({ state, body }) => {
        required(body, ['player_id', 'idempotency_key']);
        const p = getProfile(state, body.player_id);
        const existing = state.deletion_requests[body.idempotency_key];
        if (existing) return { status: 200, body: existing };
        // Sandbox: deletion is immediate. The profile is kept as a tombstone so the effect is visible.
        for (const k of ['first_name', 'last_name', 'email', 'phone', 'date_of_birth', 'ssn_last4', 'address']) delete p[k];
        p.deleted_at = new Date().toISOString();
        const record = { request_id: `DEL-${String(Object.keys(state.deletion_requests).length + 1).padStart(5, '0')}`, player_id: body.player_id, status: 'completed', idempotency_key: body.idempotency_key, requested_at: p.deleted_at };
        state.deletion_requests[body.idempotency_key] = record;
        return { status: 201, body: record };
      },
    },
  ],
};
