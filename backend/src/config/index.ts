import dotenv from "dotenv";
import path from "path";

dotenv.config({ path: path.join(__dirname, "../../.env") });

const NODE_ENV = process.env.NODE_ENV || 'development';
const jwtSecret = process.env.JWT_SECRET;
if (NODE_ENV === 'production' && (!jwtSecret || jwtSecret.length < 32)) {
    // Fail at boot, not at the first login: a weak/missing signing key breaks every session.
    throw new Error('JWT_SECRET must be set (at least 32 characters) in production');
}

export default {
    // Signing key for access tokens. The dev fallback must never reach production (guarded above).
    jwtSecret: jwtSecret || 'dev-only-insecure-secret-do-not-use-in-production',
    secret : process.env.secret || "default_secret_key",
    NODE_ENV: process.env.NODE_ENV || 'development', // Checks if the environment type (e.g., 'production' or 'development') is set; if not, it uses 'development' as default.
    logDir: 'logs',
    port: process.env.PORT ? parseInt(process.env.PORT) : 3000, // Sets the port for the application; defaults to 3000 if not specified in the environment variables.
    host: process.env.HOST || 'localhost', // Sets the host for the application; defaults to 'localhost' if not specified in the environment variables.
}