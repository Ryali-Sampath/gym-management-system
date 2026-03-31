import jwt from 'jsonwebtoken';

const SECRET = process.env.JWT_SECRET || 'dev-secret';

export const authRequired = (req, res, next) => {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return res.status(401).json({ error: 'Token requerido' });

  try {
    const payload = jwt.verify(token, SECRET); // { id, rol, email, iat, exp }
    req.user = payload;
    return next();
  } catch (e) {
    return res.status(401).json({ error: 'Token inválido' });
  }
};

export const isAdmin = (req, res, next) => {
  if (req.user?.rol === 'ADMIN') return next();
  return res.status(403).json({ error: 'Requiere rol ADMIN' });
};
