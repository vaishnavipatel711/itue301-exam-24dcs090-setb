// Role check. Usage: authorize('doctor') or authorize('patient', 'admin')
// Must run AFTER authGuard, because it reads req.user
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ success: false, message: 'You do not have permission for this action' });
    }
    next();
  };
};

module.exports = authorize;
