import prettier from 'eslint-config-prettier';
import path from 'node:path';
import js from '@eslint/js';
import svelte from 'eslint-plugin-svelte';
import { defineConfig, includeIgnoreFile } from 'eslint/config';
import globals from 'globals';
import ts from 'typescript-eslint';

const gitignorePath = path.resolve(import.meta.dirname, '.gitignore');

export default defineConfig(
	includeIgnoreFile(gitignorePath),
	js.configs.recommended,
	ts.configs.recommendedTypeChecked,
	svelte.configs.recommended,
	prettier,
	svelte.configs.prettier,
	{
		languageOptions: {
			parserOptions: { projectService: true },
			globals: { ...globals.browser, ...globals.node }
		},
		rules: {
			// typescript-eslint recommends disabling no-undef on TypeScript projects.
			'no-undef': 'off'
		}
	},
	{
		files: ['**/*.svelte', '**/*.svelte.ts', '**/*.svelte.js'],
		languageOptions: {
			parserOptions: {
				projectService: true,
				extraFileExtensions: ['.svelte'],
				parser: ts.parser
			}
		}
	},
	{
		// Pure player domain: no Svelte, SvelteKit, DOM/adapter, storage, or server imports.
		files: ['src/lib/player/domain/**/*.ts'],
		rules: {
			'no-restricted-imports': [
				'error',
				{
					patterns: [
						{
							group: [
								'svelte',
								'svelte/*',
								'$app/*',
								'$env/*',
								'#lib/server/*',
								'#lib/player/adapters/*',
								'#lib/player/application/*',
								'#lib/repositories/*',
								'#lib/components/*',
								'#lib/features/*',
								'#lib/stores/*',
								'idb'
							],
							message:
								'player/domain must remain pure TypeScript with no Svelte, DOM, adapter, database, or server imports.'
						}
					]
				}
			]
		}
	},
	{
		// Player application layer: coordinate through domain/contracts, not concrete adapters or Svelte.
		files: ['src/lib/player/application/**/*.ts'],
		rules: {
			'no-restricted-imports': [
				'error',
				{
					patterns: [
						{
							group: [
								'svelte',
								'svelte/*',
								'#lib/server/*',
								'#lib/player/adapters/*',
								'#lib/repositories/indexeddb/*',
								'idb'
							],
							message:
								'player/application must coordinate through interfaces and must not depend on concrete adapters, IndexedDB, Svelte, or server code.'
						}
					]
				}
			]
		}
	},
	{
		// Presentational UI components must stay agnostic of providers, repositories, and server code.
		files: ['src/lib/components/ui/**/*.{ts,svelte}'],
		rules: {
			'no-restricted-imports': [
				'error',
				{
					patterns: [
						{
							group: [
								'#lib/server/*',
								'#lib/repositories/*',
								'#lib/player/adapters/*',
								'$env/dynamic/private',
								'$env/static/private',
								'idb'
							],
							message:
								'components/ui must stay purely presentational and cannot import server, provider adapter, or repository modules.'
						}
					]
				}
			]
		}
	},
	{
		// Prevent server-only modules and private env from being imported in client-facing layers.
		files: [
			'src/lib/components/**/*.{ts,svelte}',
			'src/lib/features/**/*.{ts,svelte}',
			'src/lib/player/**/*.ts',
			'src/lib/repositories/**/*.ts',
			'src/lib/stores/**/*.ts',
			'src/lib/config/**/*.ts',
			'src/routes/**/*.svelte'
		],
		rules: {
			'no-restricted-imports': [
				'error',
				{
					patterns: [
						{
							group: [
								'#lib/server/*',
								'$app/env/private',
								'$env/dynamic/private',
								'$env/static/private'
							],
							message:
								'Server-only modules and private environment variables cannot be imported into client-facing code.'
						}
					]
				}
			]
		}
	},
	{
		// Node scripts are plain ESM JS outside tsconfig projectService.
		files: ['scripts/**/*.mjs'],
		extends: [ts.configs.disableTypeChecked],
		languageOptions: {
			globals: { ...globals.node }
		}
	}
);
