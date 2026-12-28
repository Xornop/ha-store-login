'use strict';

// Login with the user's own browser: we only hand out the login link and later exchange the
// code from the text the user pastes back. For stores whose bot protection refuses our browser.
const crypto = require('crypto');
const express = require('express');
const providers = require('./providers');

const MANUAL_TIMEOUT_MS = 15 * 60 * 1000;
const MAX_PENDING = 20;

const pending = new Map();

function forget(id) {
  const login = pending.get(id);
  if (login) clearTimeout(login.timer);
  pending.delete(id);
}

const router = express.Router();
router.use(express.json({ limit: '500kb' }));

router.post('/start', (req, res) => {
  const key = String((req.body || {}).provider || '');
  if (!providers.list.some((p) => p.key === key && p.manual)) {
    return res.status(400).json({ key: 'manual_unsupported' });
  }
  if (pending.size >= MAX_PENDING) forget(pending.keys().next().value);
  const provider = providers.create(key);
  const id = crypto.randomUUID();
  const timer = setTimeout(() => forget(id), MANUAL_TIMEOUT_MS);
  timer.unref();
  pending.set(id, { provider, timer });
  return res.json({ id, links: provider.manualLinks });
});

router.post('/finish', async (req, res) => {
  const { id, value } = req.body || {};
  const login = pending.get(id);
  if (!login) return res.status(410).json({ key: 'manual_expired', restart: true });

  const { provider } = login;
  const redirect = provider.findRedirect(String(value || ''));
  if (redirect && new URL(redirect).searchParams.get('error') === 'login_required') {
    return res.status(400).json({ key: 'manual_not_logged_in' });
  }
  const code = provider.extract(redirect);
  // Wrong text pasted, or from an older link: keep this login so the user can try again
  if (!code) return res.status(400).json({ key: 'manual_no_code' });

  forget(id); // a code works only once
  try {
    const tokens = await provider.exchange(code);
    if (!tokens.refresh_token) throw new Error('No refresh token received');
    return res.json({ refresh_token: tokens.refresh_token });
  } catch (err) {
    console.error(`${provider.name} manual login failed: ${err.message}`);
    return res.status(502).json({ key: 'login_failed', detail: err.message, restart: true });
  }
});

module.exports = router;
