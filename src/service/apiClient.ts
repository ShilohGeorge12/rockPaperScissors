/**
 * Shared HTTP client for all backend services.
 *
 * Centralises three concerns that were previously duplicated (and
 * inconsistent) across every service file:
 *   1. The API base URL, with a single sensible fallback.
 *   2. The auth token (Authorization: Bearer ...) when the user is logged in.
 *   3. A stable anonymous session id. The backend echoes an X-Session-Id
 *      header; we persist it so every feature (stats, achievements, saves,
 *      time-attack, tournaments) resolves to the same identity.
 */

export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
export const SOCKET_URL =
	import.meta.env.VITE_SOCKET_URL ||
	API_URL.replace(/\/api\/?$/, '') ||
	'http://localhost:5000';

const TOKEN_KEY = 'rps_auth_token';
const SESSION_KEY = 'rps_session_id';

export const getToken = (): string | null => localStorage.getItem(TOKEN_KEY);
export const getSessionId = (): string | null => localStorage.getItem(SESSION_KEY);

interface RequestOptions extends RequestInit {
	/** Abort the request after this many ms (default 8000). */
	timeoutMs?: number;
}

export async function apiRequest<T = any>(endpoint: string, options: RequestOptions = {}): Promise<T> {
	const { timeoutMs = 8000, headers, ...rest } = options;

	const mergedHeaders: Record<string, string> = {
		'Content-Type': 'application/json',
		...(headers as Record<string, string>),
	};

	const token = getToken();
	if (token) mergedHeaders['Authorization'] = `Bearer ${token}`;

	const sessionId = getSessionId();
	if (sessionId) mergedHeaders['X-Session-Id'] = sessionId;

	const controller = new AbortController();
	const timer = setTimeout(() => controller.abort(), timeoutMs);

	let response: Response;
	try {
		response = await fetch(`${API_URL}${endpoint}`, {
			...rest,
			headers: mergedHeaders,
			signal: controller.signal,
		});
	} finally {
		clearTimeout(timer);
	}

	// Persist a freshly issued session id so subsequent requests reuse it.
	const issuedSessionId = response.headers.get('X-Session-Id');
	if (issuedSessionId && !sessionId) {
		localStorage.setItem(SESSION_KEY, issuedSessionId);
	}

	const result = (await response.json().catch(() => ({}))) as { data?: T; error?: string };
	if (!response.ok) {
		throw new Error(result.error || 'Request failed');
	}
	return result.data as T;
}
