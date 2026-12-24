import { promises as fs } from "fs";
import path from "path";
import crypto from "crypto";

const DATA_DIR = path.join(process.cwd(), "data");
const USERS_FILE = path.join(DATA_DIR, "users.json");

export async function readUsers() {
  try {
    return JSON.parse(await fs.readFile(USERS_FILE, "utf8"));
  } catch {
    return [];
  }
}

export async function writeUsers(users) {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(USERS_FILE, JSON.stringify(users, null, 2));
}

export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

const DUMMY_HASH = hashPassword("dummy-password");

export function verifyPassword(password, stored) {
  const [salt, hex] = (stored || DUMMY_HASH).split(":");
  if (!salt || !hex) return false;
  try {
    const attempt = crypto.scryptSync(password, salt, 64);
    const expected = Buffer.from(hex, "hex");
    if (attempt.length !== expected.length) return false;
    return crypto.timingSafeEqual(attempt, expected) && Boolean(stored);
  } catch {
    return false;
  }
}

export const publicUser = (u) => ({ id: u.id, name: u.name, email: u.email });
