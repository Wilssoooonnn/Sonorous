import { z } from 'zod';

const publicConfigSchema = z.object({
	appName: z.string().trim().min(1, 'PUBLIC_APP_NAME must not be empty').default('Sonorous')
});

export type PublicConfig = Readonly<z.infer<typeof publicConfigSchema>>;

export class PublicConfigError extends Error {
	readonly invalidVariables: readonly string[];

	constructor(invalidVariables: readonly string[], details: readonly string[]) {
		super(`Invalid public environment configuration: ${details.join('; ')}`);
		this.name = 'PublicConfigError';
		this.invalidVariables = invalidVariables;
	}
}

function normalizeOptionalString(value: string | undefined): string | undefined {
	if (value === undefined) {
		return undefined;
	}
	const trimmed = value.trim();
	return trimmed.length === 0 ? undefined : trimmed;
}

/**
 * Pure parser for public runtime configuration.
 * Only reads PUBLIC_ variables; never accesses server secrets.
 */
export function parsePublicConfig(source: Record<string, string | undefined>): PublicConfig {
	const result = publicConfigSchema.safeParse({
		appName: normalizeOptionalString(source.PUBLIC_APP_NAME)
	});

	if (!result.success) {
		const invalidVariables: string[] = [];
		const details: string[] = [];

		for (const issue of result.error.issues) {
			const varName = issue.path[0] === 'appName' ? 'PUBLIC_APP_NAME' : 'PUBLIC_CONFIG';
			if (!invalidVariables.includes(varName)) {
				invalidVariables.push(varName);
			}
			details.push(`${varName} (${issue.message})`);
		}

		throw new PublicConfigError(invalidVariables, details);
	}

	return Object.freeze(result.data);
}
