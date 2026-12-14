const API_BASE_URL = import.meta.env.VITE_API_URL || "/api";

export function apiUrl(path: string): string {
    const base = API_BASE_URL.replace(/\/+$/, "");
    const endpoint = path.replace(/^\/+/, "");

    return `${base}/${endpoint}`;
}
