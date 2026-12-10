import { apiFetch, setRefreshHandler } from '@/lib/api';
import { setAccessToken } from '@/lib/token';
import type {
    AuthResponse,
    AuthUser,
    LoginPayload,
    RegisterPayload,
} from '@/types/auth';

// Chống React StrictMode ở dev gọi /auth/refresh 2 lần cùng lúc làm hỏng Token Rotation
let pendingSessionRefresh: Promise<AuthResponse | null> | null = null;

export const authService = {
    register(payload: RegisterPayload) {
        return apiFetch<AuthUser>(
            '/auth/register',
            {
                method: 'POST',
                body: JSON.stringify(payload),
            },
            false,
        );
    },

    async login(payload: LoginPayload) {
        const data = await apiFetch<AuthResponse>(
            '/auth/login',
            {
                method: 'POST',
                body: JSON.stringify(payload),
            },
            false,
        );
        setAccessToken(data.accessToken);
        return data;
    },

    refreshSession(): Promise<AuthResponse | null> {
        if (!pendingSessionRefresh) {
            pendingSessionRefresh = (async () => {
                try {
                    const data = await apiFetch<AuthResponse>(
                        '/auth/refresh',
                        { method: 'POST' },
                        false,
                    );
                    setAccessToken(data.accessToken);
                    return data;
                } catch {
                    setAccessToken(null);
                    return null;
                } finally {
                    pendingSessionRefresh = null;
                }
            })();
        }
        return pendingSessionRefresh;
    },

    async logout() {
        try {
            return await apiFetch<{ message: string }>(
                '/auth/logout',
                { method: 'POST' },
                false,
            );
        } finally {
            setAccessToken(null);
        }
    },

    getMe() {
        return apiFetch<AuthUser>('/auth/me');
    },

    testAdminOnly() {
        return apiFetch<{ message: string; user: unknown }>('/auth/admin-only');
    },
};

// Đăng ký cách refresh token vào bộ apiFetch dùng chung
setRefreshHandler(async () => {
    const refreshed = await authService.refreshSession();
    return refreshed?.accessToken ?? null;
});