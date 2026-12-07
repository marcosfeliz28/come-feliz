const { withEntitlementsPlist } = require('expo/config-plugins');

// The QA app never uses push. With QA_LOCAL_NOTIFICATIONS=1 (app.config.ts) the expo-notifications plugin stays for local
// reminders, and its iOS side adds the push entitlement (aps-environment); Expo also adds it on its own when the plugin is
// not listed. This removes it. It is listed FIRST among the QA plugins: config mods run in reverse order of the plugins,
// so its change is applied after every other plugin's.
function applyQaNoPush(entitlements) {
  delete entitlements['aps-environment'];
  return entitlements;
}

module.exports = (config) => withEntitlementsPlist(config, (mod) => {
  mod.modResults = applyQaNoPush(mod.modResults);
  return mod;
});
module.exports.applyQaNoPush = applyQaNoPush;
