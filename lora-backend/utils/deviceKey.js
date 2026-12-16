const crypto = require('crypto');

function generateDeviceKey(prefix = 'dev') {
  return `${prefix}_${crypto.randomBytes(24).toString('hex')}`;
}

function hashDeviceKey(value) {
  return crypto.createHash('sha256').update(String(value)).digest('hex');
}

module.exports = { generateDeviceKey, hashDeviceKey };
