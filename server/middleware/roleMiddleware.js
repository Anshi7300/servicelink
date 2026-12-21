// Usage: router.get("/x", protect, authorize("ADMIN"), handler)
export const authorize = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user.role)) {
    res.status(403);
    return next(new Error("You do not have permission for this action"));
  }
  next();
};
