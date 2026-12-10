import { getAccessToken } from './token';

const API_URL =
    process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000';

type RefreshHandler = () => Promise<string | null>;

let refreshHandler: RefreshHandler | null = null;
let refreshPromise: Promise<string | null> | null = null;

export function setRefreshHandler(handler: RefreshHandler): void {
    refreshHandler = handler;
}

async function runRefreshOnce(): Promise<string | null> {
    if (!refreshHandler) return null;
    if (!refreshPromise) {
        refreshPromise = refreshHandler().finally(() => {
            refreshPromise = null;
        });
    }
    return refreshPromise;
}

export async function apiFetch<T>(
    path: string,
    options: RequestInit = {},
    retry = true,
): Promise<T> {
    const headers = new Headers(options.headers);
    if (options.body && !headers.has('Content-Type')) {
        headers.set('Content-Type', 'application/json');
    }

    const token = getAccessToken();
    if (token) {
        headers.set('Authorization', `Bearer ${token}`);
    }

    const res = await fetch(`${API_URL}${path}`, {
        ...options,
        headers,
        credentials: 'include', // Cho phép gửi/nhận HttpOnly Cookie qua cổng 4000
    });

    // Nếu gặp 401 -> nhờ refreshHandler lấy accessToken mới rồi gọi lại đúng 1 lần
    if (res.status === 401 && retry) {
        const newToken = await runRefreshOnce();
        if (newToken) {
            return apiFetch<T>(path, options, false);
        }
    }

    const data = await res.json().catch(() => null);

    if (!res.ok) {
        const message = Array.isArray(data?.message)
            ? data.message.join(', ')
            : data?.message || `Lỗi HTTP ${res.status}`;
        throw new Error(message);
    }

    return data as T;
}