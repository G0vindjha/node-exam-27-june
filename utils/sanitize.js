const xss = require('xss');

const sanitizeString = (value) => {
  if (typeof value !== 'string') return value;
  return xss(value);
};

module.exports = { sanitizeString }