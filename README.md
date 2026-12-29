# Store Login

Home Assistant app that lets you log in to a supermarket **in a browser inside Home Assistant** and gives you the token that the **Store Receipts** integration needs.

## How to use

1. Install and start the app, then open it from the sidebar (*Open Web UI*).
2. Choose a store. A temporary browser opens in the page. Tap fields to type, tap to click, drag to scroll, and use **← Back** to go back a page.
3. Log in like you normally would (including captchas and verification codes).
4. When the login succeeds you get a token. Copy it.
5. In Home Assistant: *Settings → Devices & services → Add integration → Store Receipts*, choose the same store and paste the token in **Refresh token**.

Use each token only once: some stores replace it when it is first used.

## Lidl: "Access Denied" or logging in with Google

Lidl's bot protection sometimes refuses the browser inside the app, especially when using a third party Sign-in like Google. Choose **Lidl: use your own browser** instead. This works on a computer and on an Android phone, with Chrome, Edge or Firefox (not on an iPhone or in Safari):

1. Open one of the two login links (email/phone number or Google) and log in. At the end the page seems to do nothing, or you see the Lidl Plus app or a warning that the information you are about to submit is not secure. That is normal: you are logged in, but not done yet. **Do not click "Send anyway" or "Continue anyway"** and leave that page open.
2. Go back to Store Login and tap **Copy code address**. Now go to the page from step 1 (the one with the warning), paste the code address in the address bar at the top, replacing the address that is there, and press Enter. You see a page with code.
3. Select all text on that page, copy it and paste it in Store Login right away to get your token. Do not share this text with anyone.

## Good to know

- The browser session is temporary. It closes after the login, when you press **Stop**, or after 5 minutes.
- **Action** does not give a short code but a longer text with your session cookies. It only works for the IP address and browser identity used here, so Home Assistant and the add-on must be on the same network.
- The interface is available in English and Dutch (it follows your browser language).

## Notes

Unofficial. Not affiliated with any of the stores. Your password is typed into the store's own login page in the temporary browser; Home Assistant only receives the token.

See the [Store Receipts integration](https://github.com/Xornop/ha-store-receipts) for installation and the manual alternative.
