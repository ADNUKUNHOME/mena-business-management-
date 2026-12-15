
import { getCurrentUser } from "@/lib/auth/current-user";

export async function getApiIdentity() {
    return getCurrentUser();
}
