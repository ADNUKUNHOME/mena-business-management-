
import {
    randomBytes,
    scrypt,
    timingSafeEqual,
} from "node:crypto";
import { promisify } from "node:util";

const scryptAsync = promisify(scrypt);

const KEY_LENGTH = 64;

export async function hashPassword(password: string): Promise<string> {
    const salt = randomBytes(16).toString("hex");

    const derivedKey = (await scryptAsync(
        password,
        salt,
        KEY_LENGTH,
    )) as Buffer;

    return `scrypt$${salt}$${derivedKey.toString("hex")}`;
}

export async function verifyPassword(
    password: string,
    storedHash: string,
): Promise<boolean> {
    const [algorithm, salt, hash] = storedHash.split("$");

    if (algorithm !== "scrypt" || !salt || !hash) {
        return false;
    }

    try {
        const storedKey = Buffer.from(hash, "hex");

        if (storedKey.length !== KEY_LENGTH) {
            return false;
        }

        const derivedKey = (await scryptAsync(
            password,
            salt,
            KEY_LENGTH,
        )) as Buffer;

        return timingSafeEqual(storedKey, derivedKey);
    } catch {
        return false;
    }
}
