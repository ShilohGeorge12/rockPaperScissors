import { ChildProcess, spawn, spawnSync } from 'node:child_process';
import net from 'node:net';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { MongoMemoryServer } from 'mongodb-memory-server';

import { BACKEND_PORT, BASE_URL, FRONTEND_PORT } from '../playwright.config';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const FRONTEND_DIR = path.resolve(HERE, '..');
const BACKEND_DIR = path.resolve(HERE, '..', '..', 'backend');

// Reuse an already-downloaded mongod binary rather than letting mms fetch a
// fresh ~880MB copy. The backend test suite downloads it into its local cache;
// point mms straight at it so E2E has no download step.
function findCachedMongod(): string | undefined {
	const caches = [
		path.join(FRONTEND_DIR, 'node_modules/.cache/mongodb-memory-server'),
		path.join(BACKEND_DIR, 'node_modules/.cache/mongodb-memory-server'),
	];
	for (const dir of caches) {
		if (!fs.existsSync(dir)) continue;
		const hit = fs.readdirSync(dir).find((f) => /^mongod.*\.exe$/.test(f));
		if (hit) return path.join(dir, hit);
	}
	return undefined;
}

// Fail fast if a port is already held: otherwise a leftover server from a prior
// aborted run would silently absorb the suite and tests would hit a stale app.
function assertPortFree(port: number): Promise<void> {
	return new Promise((resolve, reject) => {
		const socket = net.connect({ port, host: '127.0.0.1' });
		socket.setTimeout(1000);
		socket.on('connect', () => {
			socket.destroy();
			reject(new Error(`Port ${port} is already in use. Stop the leftover test server before running E2E.`));
		});
		const ok = () => {
			socket.destroy();
			resolve();
		};
		socket.on('error', ok);
		socket.on('timeout', ok);
	});
}

// Poll a URL until it responds (any HTTP status counts as "up"), or time out.
async function waitForServer(url: string, label: string, timeoutMs = 90000): Promise<void> {
	const start = Date.now();
	while (Date.now() - start < timeoutMs) {
		try {
			await fetch(url);
			return;
		} catch {
			await new Promise((r) => setTimeout(r, 500));
		}
	}
	throw new Error(`Timed out waiting for ${label} at ${url}`);
}

// On Windows, ts-node-dev / vite spawn child processes; kill the whole tree.
function killTree(child: ChildProcess | undefined): void {
	if (!child || child.pid === undefined) return;
	if (process.platform === 'win32') {
		spawn('taskkill', ['/pid', String(child.pid), '/T', '/F'], { stdio: 'ignore' });
	} else {
		try {
			process.kill(-child.pid, 'SIGTERM');
		} catch {
			child.kill('SIGTERM');
		}
	}
}

export default async function globalSetup() {
	await assertPortFree(BACKEND_PORT);
	await assertPortFree(FRONTEND_PORT);

	const cachedBinary = findCachedMongod();
	if (cachedBinary) {
		process.env.MONGOMS_SYSTEM_BINARY = cachedBinary;
	}

	const mongod = await MongoMemoryServer.create();
	const databaseUrl = mongod.getUri('rps_e2e');

	const commonEnv = {
		...process.env,
		NODE_ENV: 'test',
		JWT_SECRET: 'e2e-jwt-secret',
	};

	const backend = spawn('npm', ['run', 'dev'], {
		cwd: BACKEND_DIR,
		shell: true,
		stdio: 'inherit',
		env: {
			...commonEnv,
			PORT: String(BACKEND_PORT),
			DATABASE_URL: databaseUrl,
			FRONTEND_URL: BASE_URL,
		},
	});

	// Serve the frontend from a production build via `vite preview` rather than
	// the dev server. Under the dev server, Vite does on-the-fly esbuild
	// dependency pre-bundling on first load; while Playwright's browser workers
	// saturate the CPU that optimization crawls and Vite holds module requests,
	// serving a blank app for the whole run (every content assertion then fails
	// even though the app is healthy). A prebuilt bundle is static, so there is
	// no optimization step and the first navigation renders immediately.
	// VITE_API_URL / socket URL are inlined at build time, so pass them here.
	const frontendApiEnv = {
		...commonEnv,
		VITE_API_URL: `http://localhost:${BACKEND_PORT}/api`,
	};
	const build = spawnSync('npm', ['run', 'build'], {
		cwd: FRONTEND_DIR,
		shell: true,
		stdio: 'inherit',
		env: frontendApiEnv,
	});
	if (build.status !== 0) {
		throw new Error(`Frontend build failed (exit ${build.status}); cannot run E2E.`);
	}

	const frontend = spawn('npm', ['run', 'preview', '--', '--port', String(FRONTEND_PORT), '--strictPort'], {
		cwd: FRONTEND_DIR,
		shell: true,
		stdio: 'inherit',
		env: frontendApiEnv,
	});

	await waitForServer(`http://localhost:${BACKEND_PORT}/api/health`, 'backend');
	await waitForServer(BASE_URL, 'frontend');

	// Returned function runs as global teardown after the whole suite.
	return async () => {
		killTree(backend);
		killTree(frontend);
		await mongod.stop();
	};
}
