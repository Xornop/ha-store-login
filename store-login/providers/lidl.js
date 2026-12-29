'use strict';

// Lidl Plus: OpenID Connect with PKCE, redirect com.lidlplus.app://callback?code=...
const { pkce, randomState, extractCode } = require('./util');

const LIDL = {
  domain: 'accounts.lidl.com',
  clientId: 'LidlPlusNativeClient',
  redirect: 'com.lidlplus.app://callback',
  scope: 'openid profile offline_access lpprofile lpapis',
  country: 'NL',
  language: 'nl-NL',
};

// Read the code from what the user pasted: the page source with the answer form, or the app
// redirect itself (also inside a console line or cURL command). Returns a redirect address.
function findRedirect(text) {
  const direct = text.match(/com\.lidlplus\.app:\/\/callback\?[^\s'"<>^]+/);
  if (direct) return direct[0];
  const field = (name) => (text.match(new RegExp(`name=['"]${name}['"]\\s+value=['"]([^'"]+)['"]`)) || [])[1];
  const query = new URLSearchParams();
  for (const name of ['code', 'state', 'error']) if (field(name)) query.set(name, field(name));
  return query.size ? `${LIDL.redirect}?${query}` : null;
}

module.exports = {
  key: 'lidl',
  name: 'Lidl',
  // Lidl's bot protection sometimes refuses the add-on browser ("Access Denied")
  manual: true,
  create() {
    const { verifier, challenge } = pkce();
    const state = randomState();
    const params = new URLSearchParams({
      client_id: LIDL.clientId,
      response_type: 'code',
      scope: LIDL.scope,
      redirect_uri: LIDL.redirect,
      code_challenge: challenge,
      code_challenge_method: 'S256',
      state,
      Country: LIDL.country,
      language: LIDL.language,
    });
    // Own browser, step 1: a normal login (only the Lidl session cookie matters). Step 2: with
    // form_post Lidl puts the code in a normal page and view-source shows that page as text.
    // Don't use form_post for step 1: Chrome then warns that the form is not secure.
    const formQuery = `${params}&response_mode=form_post`;
    const social = new URLSearchParams({
      ReturnUrl: `/connect/authorize/callback?${params}`,
      provider: 'Google',
    });
    return {
      authUrl: `https://${LIDL.domain}/connect/authorize?${params.toString()}`,
      manualLinks: {
        login: `https://${LIDL.domain}/connect/authorize?${params}`,
        // Lidl accepts Google for the Netherlands, but its Dutch login page has no button for it
        google: `https://${LIDL.domain}/account/social-login?${social}`,
        source: `view-source:https://${LIDL.domain}/connect/authorize?${formQuery}&prompt=none`,
      },
      findRedirect,
      extract: (value) => extractCode(value, 'com.lidlplus.app:', state),
      exchange: async (code) => {
        const basic = Buffer.from(`${LIDL.clientId}:secret`).toString('base64');
        const res = await fetch(`https://${LIDL.domain}/connect/token`, {
          method: 'POST',
          headers: {
            Authorization: `Basic ${basic}`,
            'Content-Type': 'application/x-www-form-urlencoded',
          },
          body: new URLSearchParams({
            grant_type: 'authorization_code',
            code,
            redirect_uri: LIDL.redirect,
            code_verifier: verifier,
          }).toString(),
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      },
    };
  },
};
