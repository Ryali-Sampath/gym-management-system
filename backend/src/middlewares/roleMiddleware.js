// src/middlewares/roleMiddleware.js
export const requireRole = (...roles) => {
  const allow = roles.flat(); // permite requireRole('ALUMNO') o requireRole('ADMIN','COACH')
  return (req, res, next) => {
    const rol = req.user?.rol;
    if (!rol) return res.status(401).json({ error: 'No autorizado: sin sesión' });
    if (!allow.includes(rol)) {
      return res.status(403).json({ error: `No autorizado: requiere rol ${allow.join(' / ')}` });
    }
    next();
  };
};
