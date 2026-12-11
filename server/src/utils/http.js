// Small helpers shared by routes
const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
const httpError = (status, message, errors) => Object.assign(new Error(message), { status, errors });
const pick = (obj, keys) => {
  const out = {};
  for (const k of keys) if (obj && obj[k] !== undefined) out[k] = obj[k];
  return out;
};
module.exports = { wrap, httpError, pick };
