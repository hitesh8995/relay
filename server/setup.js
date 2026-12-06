import { randomBytes } from "node:crypto";
import { writeFileSync } from "node:fs";
const password = randomBytes(24).toString("hex");
try {
  writeFileSync(
    ".env",
    [
      "DB_PASSWORD=" + password,
      "DATABASE_URL=postgresql://relay:" + password + "@localhost:5434/relay",
      "JWT_SECRET=" + randomBytes(48).toString("hex"),
    ].join("\n") + "\n",
    { flag: "wx", mode: 0o600 },
  );
  console.log("Local configuration created.");
} catch (e) {
  if (e.code !== "EEXIST") throw e;
  console.log("Using existing .env");
}
