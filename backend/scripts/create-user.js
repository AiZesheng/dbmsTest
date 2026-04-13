import bcrypt from "bcryptjs";
import { pool } from "../src/db.js";

function usage() {
  // eslint-disable-next-line no-console
  console.log("Usage: npm run create-user -- <username> <password>");
}

const [, , username, password] = process.argv;

if (!username || !password) {
  usage();
  process.exit(1);
}

const passwordHash = await bcrypt.hash(String(password), 10);

await pool.execute(
  "INSERT INTO users (username, password_hash) VALUES (?, ?) ON DUPLICATE KEY UPDATE password_hash = VALUES(password_hash)",
  [String(username), passwordHash]
);

// eslint-disable-next-line no-console
console.log(`User '${username}' created/updated.`);

await pool.end();

