const crypto = require('crypto');

const SECRET = 'senzeleni-demo-secret';

function hashId(id) {
  return crypto
    .createHmac('sha256', SECRET)
    .update(String(id).trim())
    .digest('hex');
}

module.exports = { hashId };
