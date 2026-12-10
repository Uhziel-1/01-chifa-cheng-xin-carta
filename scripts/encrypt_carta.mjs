import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, "..");
const defaultSource = path.resolve(repoRoot, "..", "_fuentes-carta", "carta.source.json");
const defaultOut = path.resolve(repoRoot, "data", "carta.enc.json");

const password = process.env.CARTA_PASSWORD || process.argv[2];
const sourcePath = process.argv[3] ? path.resolve(process.argv[3]) : defaultSource;
const outPath = process.argv[4] ? path.resolve(process.argv[4]) : defaultOut;

if (!password) {
  console.error("Uso: node scripts/encrypt_carta.mjs <password> [source.json] [out.enc.json]");
  process.exit(1);
}

const rawJson = fs.readFileSync(sourcePath, "utf8");
const parsed = JSON.parse(rawJson);

const salt = crypto.randomBytes(16);
const iv = crypto.randomBytes(12);
const iterations = 150000;
const key = crypto.pbkdf2Sync(password, salt, iterations, 32, "sha256");

const cipher = crypto.createCipheriv("aes-256-gcm", key, iv);
const plaintext = Buffer.from(JSON.stringify(parsed), "utf8");
const encrypted = Buffer.concat([cipher.update(plaintext), cipher.final()]);
const tag = cipher.getAuthTag();

// Web Crypto AES-GCM expects ciphertext || tag concatenated
const combined = Buffer.concat([encrypted, tag]);

const payload = {
  alg: "AES-256-GCM",
  kdf: "PBKDF2-SHA256",
  iterations,
  salt: salt.toString("base64"),
  iv: iv.toString("base64"),
  data: combined.toString("base64"),
  version: parsed.version || new Date().toISOString().slice(0, 10)
};

fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(outPath, JSON.stringify(payload), "utf8");

const totalItems = parsed.sections.reduce((acc, s) => acc + s.items.length, 0);
console.log(`Cifrado OK: ${parsed.sections.length} secciones, ${totalItems} platos -> ${outPath}`);
