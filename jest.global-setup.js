// Every test runs in a time zone with daylight-saving changes, so date bugs around 23- or 25-hour
// days show up regardless of the machine's own time zone.
module.exports = async () => {
  process.env.TZ = 'America/New_York';
};
