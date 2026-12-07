// Every test runs in a time zone with daylight-saving changes, so date bugs around 23- or 25-hour
// days show up regardless of the machine's own time zone.
module.exports = async () => {
  process.env.TZ = 'America/New_York';
  // jest-expo creates a fresh environment per suite. Its lazy Expo fetch getter can otherwise be
  // evaluated after an environment is torn down, turning an all-green run into exit code 1.
  // Tests use React Native's fetch implementation (or their explicit mocks) instead.
  process.env.EXPO_PUBLIC_USE_RN_FETCH = '1';
};
