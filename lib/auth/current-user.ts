
import { cookies } from "next/headers";

import {
    getSessionUser,
    SESSION_COOKIE_NAME,
} from "@/lib/auth/session";

export async function getCurrentUser() {
    const cookieStore = await cookies();
    const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;

    if (!token) {
        return null;
    }

    return getSessionUser(token);
}
