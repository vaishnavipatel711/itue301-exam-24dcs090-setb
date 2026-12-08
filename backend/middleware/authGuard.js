const jwt = require('jsonwebtoken');

// Protects routes: checks the "Authorization: Bearer <token>" header
const authGuard = (req, res, next) => {
  const header = req.headers.authorization;

  if (!header || !header.startsWith('Bearer ')) {
    return res.status(401).json({ success: false, message: 'Authentication token missing' });
  }

  const token = header.split(' ')[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET); // throws if invalid or expired
    req.user = { id: decoded.id, role: decoded.role };         // available to later handlers
    next();
  } catch (err) {
    return res.status(401).json({ success: false, message: 'Invalid or expired token' });
  }
};

module.exports = authGuard;
