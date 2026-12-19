import crypto from "node:crypto";

export const makeResetToken = () => crypto.randomBytes(32).toString("hex");
export const hashResetToken = (token) => crypto.createHash("sha256").update(token).digest("hex");
export const validResetToken = (token) => typeof token === "string" && /^[a-f0-9]{64}$/.test(token);
export const validPassword = (password) => typeof password === "string" && password.length >= 8 && Buffer.byteLength(password, "utf8") <= 72;

export function resetUrl(token, origin = process.env.FRONTEND_URL) {
    const base = new URL(origin);
    if (base.username || base.password ||
       (base.protocol !== "https:" && !(base.protocol === "http:" && ["localhost", "127.0.0.1", "[::1]"].includes(base.hostname)))) {
        throw new Error("FRONTEND_URL must be HTTPS outside local development.");
    }
    const url = new URL("/reset-password", base.origin);
    // Keep the token in the URL fragment so the reset page's GET request does not log it.
    url.hash = new URLSearchParams({token}).toString();
    return url.href;
}
