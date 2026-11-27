/* Read the separate four-document preflight result BEFORE starting this export. */
const fs = require('fs'), path = require('path'), crypto = require('crypto');
module.exports = function assertPreflight(id) {
  const folder = path.join(__dirname, 'preflight');
  const files = fs.readdirSync(folder).filter(name => name.startsWith(id + '-') && name.endsWith('.json')).sort();
  if (!files.length) throw Error('Run and read the separate four-document preflight before this proof');
  const record = JSON.parse(fs.readFileSync(path.join(folder, files.at(-1)), 'utf8'));
  if (record.piece !== id || record.readBeforeProduction.length !== 4) throw Error('Incomplete preflight');
  const repo = path.resolve(__dirname, '../../../../..');
  for (const item of record.readBeforeProduction) {
    const digest = crypto.createHash('sha256').update(fs.readFileSync(path.join(repo, item.file))).digest('hex');
    if (digest !== item.sha256) throw Error('Protocol changed: reread the four current documents');
  }
  return record;
};
