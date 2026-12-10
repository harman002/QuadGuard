// All settings come from environment variables. No secrets in code.
export const ROLES = ["engineer", "pm"];

function parseUsers(raw) {
  let users;
  try {
    users = JSON.parse(raw || "[]");
  } catch {
    throw new Error("USERS_JSON is not valid JSON");
  }
  if (!Array.isArray(users) || users.length === 0) {
    throw new Error("USERS_JSON must be a non-empty JSON array of users");
  }
  return users.map((u, i) => {
    if (!u || typeof u.username !== "string" || !u.username.trim()) {
      throw new Error(`USERS_JSON[${i}]: username is required`);
    }
    if (!ROLES.includes(u.role)) {
      throw new Error(`USERS_JSON[${i}]: role must be one of ${ROLES.join(", ")}`);
    }
    if (typeof u.passwordHash !== "string" || !/^\$2[aby]\$\d\d\$/.test(u.passwordHash)) {
      throw new Error(`USERS_JSON[${i}]: passwordHash must be a bcrypt hash (npm run hash-password)`);
    }
    return {
      username: u.username.trim().toLowerCase(),
      name: u.name || u.username,
      role: u.role,
      passwordHash: u.passwordHash
    };
  });
}

export function loadConfig(env = process.env) {
  if (!env.JWT_SECRET || env.JWT_SECRET.length < 32) {
    throw new Error("JWT_SECRET is required (at least 32 characters)");
  }
  const dataSource = env.DATA_SOURCE || "fixture";
  if (!["fixture", "dynamodb"].includes(dataSource)) {
    throw new Error('DATA_SOURCE must be "fixture" or "dynamodb"');
  }
  return {
    port: Number(env.PORT || 5000),
    nodeEnv: env.NODE_ENV || "development",
    frontendOrigins: (env.FRONTEND_ORIGIN || "")
      .split(",")
      .map((o) => o.trim().replace(/\/$/, ""))
      .filter(Boolean),
    jwtSecret: env.JWT_SECRET,
    jwtExpiresIn: env.JWT_EXPIRES_IN || "8h",
    users: parseUsers(env.USERS_JSON),
    dataSource,
    fixturesDir: env.FIXTURES_DIR || null,
    tableName: env.TABLE_NAME || "QuadGuardMVPInspections",
    awsRegion: env.AWS_REGION || "ap-southeast-2",
    loginLimit: Number(env.LOGIN_RATE_LIMIT || 10),
    env
  };
}
