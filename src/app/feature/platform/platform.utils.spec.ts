import { describe, expect, it } from 'vitest';
import { messageOf } from './platform.utils';

describe('messageOf', () => {
	it('adds the plugin error code', () => {
		const error = Object.assign(new Error('No key'), { code: 'ENCRYPTION_UNAVAILABLE' });
		expect(messageOf(error)).toBe('ENCRYPTION_UNAVAILABLE: No key');
	});

	it('reads plain errors and objects with a message', () => {
		expect(messageOf(new Error('Broken'))).toBe('Broken');
		expect(messageOf({ message: 'From native' })).toBe('From native');
		expect(messageOf('text')).toBe('text');
	});
});
