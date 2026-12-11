/** A readable message for a plugin error, with its code when the plugin gives one. */
export function messageOf(error: unknown): string {
	if (error instanceof Error) {
		const code = (error as Error & { code?: unknown }).code;
		return typeof code === 'string' && code ? `${code}: ${error.message}` : error.message;
	}
	if (typeof error === 'object' && error && 'message' in error) {
		return String(error.message);
	}
	return String(error);
}
