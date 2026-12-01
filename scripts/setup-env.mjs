import { randomBytes } from 'node:crypto';
import { access, chmod, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '..');

const envExamplePath = path.join(projectRoot, '.env.example');
const envPath = path.join(projectRoot, '.env');

const SECRET_KEYS = ['SESSION_SECRET', 'TOKEN_ENCRYPTION_KEY'];

async function fileExists(targetPath) {
	try {
		await access(targetPath);
		return true;
	} catch {
		return false;
	}
}

function generateSecretHex(bytes = 32) {
	return randomBytes(bytes).toString('hex');
}

function populateEmptySecrets(template) {
	const lines = template.split(/\r?\n/);

	return lines
		.map((line) => {
			for (const key of SECRET_KEYS) {
				if (line === `${key}=`) {
					return `${key}=${generateSecretHex(32)}`;
				}
			}
			return line;
		})
		.join('\n');
}

async function main() {
	if (await fileExists(envPath)) {
		console.log('.env already exists. No changes were made.');
		return;
	}

	if (!(await fileExists(envExamplePath))) {
		console.error('Missing .env.example template. Cannot initialize .env.');
		process.exitCode = 1;
		return;
	}

	const template = await readFile(envExamplePath, 'utf8');
	const populated = populateEmptySecrets(template);

	// Use exclusive write flag ('wx') so concurrent runs never overwrite an existing file.
	await writeFile(envPath, populated, { encoding: 'utf8', mode: 0o600, flag: 'wx' });

	// Best-effort permission hardening on POSIX systems; ignore unsupported OS errors.
	try {
		await chmod(envPath, 0o600);
	} catch {
		// Windows or restricted filesystems may not support POSIX chmod.
	}

	console.log('Created .env from .env.example with generated local secrets.');
	console.log('Secrets were written directly to .env and are intentionally not printed.');
}

main().catch((error) => {
	const message = error instanceof Error ? error.message : 'Unknown error';
	console.error(`Failed to initialize .env: ${message}`);
	process.exitCode = 1;
});
