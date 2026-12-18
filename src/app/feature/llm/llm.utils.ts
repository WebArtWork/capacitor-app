import type { AvailabilityStatus, GetAvailabilityResult } from '@wawjs/capacitor-llm';

const statusTexts: Record<AvailabilityStatus, string> = {
	available: 'ready',
	downloadable: 'the model can be downloaded',
	downloading: 'the model is downloading',
	'not-installed': 'Ollama is not installed',
	'not-ready': 'the model is not ready yet',
	'not-enabled': 'turned off on this device (Apple Intelligence or AICore)',
	'device-not-eligible': 'this device cannot run the model',
	unavailable: 'no model on this platform',
};

/** One readable line about where chats would run. */
export function describeAvailability(result: GetAvailabilityResult): string {
	const device = `Device model: ${statusTexts[result.status]}.`;
	if (result.backend === 'server') {
		return `${device} Chats use the server.`;
	}
	if (result.backend === 'device') {
		return `${device} Chats use the device model.`;
	}
	return result.server ? device : `${device} Set a server to chat anyway.`;
}

/** Bytes as MB or GB, for model sizes. */
export function formatSize(bytes: number): string {
	const gb = bytes / 1024 ** 3;
	return gb >= 1 ? `${gb.toFixed(1)} GB` : `${Math.round(bytes / 1024 ** 2)} MB`;
}
