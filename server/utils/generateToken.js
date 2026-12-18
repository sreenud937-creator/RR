const jwt = require('jsonwebtoken');

/**
 * Generate a signed JWT for the authenticated user.
 */
const generateToken = (userId, role) => {
  const secret = process.env.JWT_SECRET || 'railreserve_academic_dev_secret_change_in_production_2026';
  const expiresIn = process.env.JWT_EXPIRE || '7d';
  return jwt.sign({ id: userId, role }, secret, { expiresIn });
};

module.exports = generateToken;
