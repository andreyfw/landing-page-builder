// ============================================================
// Landing Page Builder - Authentication Service
// ============================================================

import type { User, AuthToken } from '../../shared/types.js';
import { store } from '../store.js';

const TOKEN_KEY = 'lpb_auth_token';
const API_BASE = '';

export async function login(email: string, password: string): Promise<User> {
  const response = await fetch(`${API_BASE}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });

  const result = await response.json();
  if (!result.success) {
    throw new Error(result.error || 'Login failed');
  }

  const authData = result.data as AuthToken;
  localStorage.setItem(TOKEN_KEY, authData.token);
  store.setUser(authData.user);
  return authData.user;
}

export async function register(email: string, password: string, name: string): Promise<User> {
  const response = await fetch(`${API_BASE}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password, name }),
  });

  const result = await response.json();
  if (!result.success) {
    throw new Error(result.error || 'Registration failed');
  }

  const authData = result.data as AuthToken;
  localStorage.setItem(TOKEN_KEY, authData.token);
  store.setUser(authData.user);
  return authData.user;
}

export function logout(): void {
  localStorage.removeItem(TOKEN_KEY);
  store.setUser(null);
  store.setProjects([]);
  store.setCurrentProject(null);
  window.location.hash = '#/login';
}

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export async function getCurrentUser(): Promise<User | null> {
  const token = getToken();
  if (!token) return null;

  try {
    const response = await fetch(`${API_BASE}/api/auth/me`, {
      headers: { Authorization: `Bearer ${token}` },
    });

    const result = await response.json();
    if (!result.success) {
      localStorage.removeItem(TOKEN_KEY);
      return null;
    }

    const user = result.data as User;
    store.setUser(user);
    return user;
  } catch {
    return null;
  }
}

export function isAuthenticated(): boolean {
  return !!getToken();
}
