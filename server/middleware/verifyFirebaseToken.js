// Expects "Authorization: Bearer <Firebase ID token>"; verifyIdToken is injected.
export function createVerifyToken(verifyIdToken) {
  return async (req, res, next) => {
    const [scheme, token] = (req.get('Authorization') ?? '').split(' ');
    if (scheme !== 'Bearer' || !token) {
      return res.status(401).json({ error: 'Missing bearer token' });
    }
    try {
      const decoded = await verifyIdToken(token);
      req.user = { uid: decoded.uid, name: decoded.name ?? 'Anonymous' };
      next();
    } catch {
      res.status(401).json({ error: 'Invalid or expired token' });
    }
  };
}