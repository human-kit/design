import js from '@eslint/js';
import ts from 'typescript-eslint';
import svelte from 'eslint-plugin-svelte';
import prettier from 'eslint-config-prettier';
import globals from 'globals';
import { defineConfig } from 'eslint/config';

export default defineConfig(
	{
		ignores: [
			'**/build/**',
			'**/.svelte-kit/**',
			'**/dist/**',
			'**/node_modules/**',
			'**/.vercel/**',
			// Gitignored scratch scripts the Playwright MCP writes; flat config does not read .gitignore.
			'.playwright-mcp/**',
			// The performance bench is its own workspace, with its own apps and their own configs.
			'bench/**'
		]
	},
	js.configs.recommended,
	...ts.configs.recommended,
	...svelte.configs['flat/recommended'],
	prettier,
	...svelte.configs['flat/prettier'],
	{
		languageOptions: {
			globals: {
				...globals.browser,
				...globals.node
			}
		}
	},
	{
		files: ['**/*.svelte', '**/*.svelte.ts', '**/*.svelte.js'],
		languageOptions: {
			parserOptions: {
				parser: ts.parser
			}
		}
	},
	{
		rules: {
			// Allow intentionally-unused identifiers prefixed with `_` (SSR stubs,
			// API-shape params like `pushDialog(_close)`, etc.) — matches the
			// convention already used across the codebase.
			'@typescript-eslint/no-unused-vars': [
				'error',
				{ argsIgnorePattern: '^_', varsIgnorePattern: '^_', caughtErrorsIgnorePattern: '^_' }
			]
		}
	}
);
