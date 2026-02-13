import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import api from '@/services/api';
import type { User, LoginDto, RegisterDto, AuthResponse } from '@/types';
import router from '@/router';

export const useAuthStore = defineStore('auth', () => {
    const token = ref<string | null>(localStorage.getItem('token'));
    const user = ref<User | null>(null);
    const loading = ref(false);
    const error = ref<string | null>(null);

    const isAuthenticated = computed(() => !!token.value);

    async function login(credentials: LoginDto) {
        loading.value = true;
        error.value = null;
        try {
            const { data } = await api.post<AuthResponse>('/auth/login', credentials);
            token.value = data.accessToken;
            user.value = data.user;
            localStorage.setItem('token', data.accessToken);
            await router.push({ name: 'Dashboard' });
        } catch (err: unknown) {
            const message = err instanceof Error ? err.message : 'Login failed';
            error.value = (err as { response?: { data?: { message?: string } } })?.response?.data?.message || message;
            throw err;
        } finally {
            loading.value = false;
        }
    }

    async function register(dto: RegisterDto) {
        loading.value = true;
        error.value = null;
        try {
            const { data } = await api.post<AuthResponse>('/auth/register', dto);
            token.value = data.accessToken;
            user.value = data.user;
            localStorage.setItem('token', data.accessToken);
            await router.push({ name: 'Dashboard' });
        } catch (err: unknown) {
            const message = err instanceof Error ? err.message : 'Registration failed';
            error.value = (err as { response?: { data?: { message?: string } } })?.response?.data?.message || message;
            throw err;
        } finally {
            loading.value = false;
        }
    }

    async function fetchProfile() {
        if (!token.value) return;
        try {
            const { data } = await api.get<User>('/auth/profile');
            user.value = data;
        } catch {
            logout();
        }
    }

    function logout() {
        token.value = null;
        user.value = null;
        localStorage.removeItem('token');
        router.push({ name: 'Login' });
    }

    return { token, user, loading, error, isAuthenticated, login, register, fetchProfile, logout };
});
