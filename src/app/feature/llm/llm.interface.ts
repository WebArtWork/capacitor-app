import type { Backend } from '@wawjs/capacitor-llm';

export interface LlmSettings {
	/** Base URL of an OpenAI-compatible server, for example http://localhost:11434/v1. Empty means none. */
	serverUrl: string;
	/** Model name on that server. */
	model: string;
	backend: Backend;
}

export interface ChatMessage {
	role: 'user' | 'assistant';
	text: string;
}
