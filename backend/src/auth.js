import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

// A valid hash to compare against when the username is unknown, so timing does not reveal users.
const DUMMY_HASH = bcrypt.hashSync("not-a-real-password", 10);

export function createAuth(config) {
  const users = new Map(config.users.map((u) => [u.username, u]));

  async function login(username, password) {
    if (typeof username !== "string" || typeof password !== "string" || !password) return null;
    const user = users.get(username.trim().toLowerCase());
    const ok = await bcrypt.compare(password, user ? user.passwordHash : DUMMY_HASH);
    if (!user || !ok) return null;
    const publicUser = { username: user.username, name: user.name, role: user.role };
    const token = jwt.sign({ name: user.name, role: user.role }, config.jwtSecret, {
      subject: user.username,
      expiresIn: config.jwtExpiresIn,
      algorithm: "HS256"
    });
    return { token, user: publicUser };
  }

  function authenticate(req, res, next) {
    const token = (req.headers.authorization || "").replace(/^Bearer\s+/i, "");
    if (!token) return res.status(401).json({ message: "Login required" });
    try {
      const p = jwt.verify(token, config.jwtSecret, { algorithms: ["HS256"] });
      const user = users.get(p.sub);
      if (!user) return res.status(401).json({ message: "Account no longer exists" });
      req.user = { username: user.username, name: user.name, role: user.role };
      next();
    } catch {
      res.status(401).json({ message: "Invalid or expired login" });
    }
  }

  const allowRoles = (...roles) => (req, res, next) =>
    roles.includes(req.user?.role) ? next() : res.status(403).json({ message: "Your role cannot do this" });

  return { login, authenticate, allowRoles };
}
