'use strict';

// To add a store: create providers/<store>.js and list it here.
const stores = [require('./ah'), require('./jumbo'), require('./lidl'), require('./action')];
const byKey = Object.fromEntries(stores.map((s) => [s.key, s]));

module.exports = {
  // manual: the store also supports logging in with the user's own browser (see manual.js)
  list: stores.map(({ key, name, manual }) => ({ key, name, manual: !!manual })),
  create(key) {
    const store = byKey[key] || stores[0];
    return { key: store.key, name: store.name, manual: !!store.manual, ...store.create() };
  },
};
