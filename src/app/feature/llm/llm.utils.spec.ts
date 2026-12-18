import { describe, expect, it } from 'vitest';
import { describeAvailability, formatSize } from './llm.utils';

describe('describeAvailability', () => {
	it('says which backend chats use', () => {
		expect(describeAvailability({ status: 'available', server: false, backend: 'device' })).toBe(
			'Device model: ready. Chats use the device model.',
		);
		expect(
			describeAvailability({ status: 'device-not-eligible', server: true, backend: 'server' }),
		).toBe('Device model: this device cannot run the model. Chats use the server.');
	});

	it('asks for a server when nothing can chat', () => {
		expect(describeAvailability({ status: 'unavailable', server: false, backend: null })).toBe(
			'Device model: no model on this platform. Set a server to chat anyway.',
		);
	});
});

describe('formatSize', () => {
	it('uses GB from 1 GB up and MB below', () => {
		expect(formatSize(3.3 * 1024 ** 3)).toBe('3.3 GB');
		expect(formatSize(500 * 1024 ** 2)).toBe('500 MB');
	});
});
