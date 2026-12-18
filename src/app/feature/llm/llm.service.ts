import { Service, signal } from '@angular/core';
import { Capacitor } from '@capacitor/core';
import { Llm, type GetAvailabilityResult, type RuntimeStatus } from '@wawjs/capacitor-llm';
import { messageOf } from '../platform/platform.utils';
import type { ChatMessage, LlmSettings } from './llm.interface';

const storageKey = 'llm-settings';
const defaults: LlmSettings = { serverUrl: '', model: '', backend: 'auto' };
const instructions = 'You are a helpful assistant in a demo app. Answer briefly.';

/** Chat through @wawjs/capacitor-llm: the device model, Ollama in Electron, or a server the tester sets. */
@Service()
export class LlmService {
	readonly settings = signal<LlmSettings>(readSettings());
	/** Bearer token for the server, kept in memory only: never stored on the device. */
	readonly token = signal('');
	readonly availability = signal<GetAvailabilityResult | null>(null);
	readonly runtime = signal<RuntimeStatus | null>(null);
	readonly messages = signal<ChatMessage[]>([]);
	readonly progress = signal<number | null>(null);
	readonly generating = signal(false);
	readonly busy = signal(false);
	readonly error = signal('');
	readonly electron = Capacitor.getPlatform() === 'electron';
	private chatId: string | null = null;
	private listening = false;

	async apply(settings: LlmSettings): Promise<void> {
		this.settings.set(settings);
		try {
			localStorage.setItem(storageKey, JSON.stringify(settings));
		} catch {
			// Storage can be blocked (private windows, some webviews); the settings still apply now.
		}
		await this.run(async () => {
			await this.configure();
			await this.resetChat();
			await this.refresh();
		});
	}

	async check(): Promise<void> {
		await this.run(async () => {
			await this.configure();
			await this.refresh();
		});
	}

	async download(): Promise<void> {
		await this.run(async () => {
			this.progress.set(0);
			try {
				await Llm.downloadModel();
			} finally {
				this.progress.set(null);
			}
			await this.refresh();
		});
	}

	/** Electron only: installs Ollama on this computer. The page asks the user first. */
	async installRuntime(): Promise<void> {
		await this.run(async () => {
			this.runtime.set(await Llm.installRuntime());
			await this.refresh();
		});
	}

	async send(prompt: string): Promise<void> {
		this.error.set('');
		this.generating.set(true);
		this.messages.update((list) => [
			...list,
			{ role: 'user', text: prompt },
			{ role: 'assistant', text: '' },
		]);
		try {
			if (!this.chatId) {
				this.chatId = (await Llm.createChat({ instructions })).id;
			}
			const { text } = await Llm.streamText({ chatId: this.chatId, prompt });
			this.setReply(text);
		} catch (error) {
			if ((error as { code?: unknown } | null)?.code === 'GENERATION_CANCELED') {
				this.appendReply(' (stopped)');
			} else {
				this.error.set(messageOf(error));
				this.dropEmptyReply();
			}
		} finally {
			this.generating.set(false);
		}
	}

	async cancel(): Promise<void> {
		if (this.chatId) {
			await Llm.cancelGeneration({ chatId: this.chatId }).catch(() => undefined);
		}
	}

	async resetChat(): Promise<void> {
		const id = this.chatId;
		this.chatId = null;
		this.messages.set([]);
		if (id) {
			await Llm.deleteChat({ id }).catch(() => undefined);
		}
	}

	private async configure(): Promise<void> {
		await this.listen();
		const { serverUrl, model, backend } = this.settings();
		await Llm.configure({
			backend,
			server: serverUrl.trim()
				? {
						url: serverUrl.trim(),
						model: model.trim() || undefined,
						headers: (): Record<string, string> => {
							const token = this.token().trim();
							return token ? { Authorization: `Bearer ${token}` } : {};
						},
					}
				: null,
		});
	}

	private async refresh(): Promise<void> {
		this.availability.set(await Llm.getAvailability());
		if (this.electron) {
			this.runtime.set(await Llm.getRuntime());
		}
	}

	private async listen(): Promise<void> {
		if (this.listening) {
			return;
		}
		this.listening = true;
		await Llm.addListener('textChunk', ({ chatId, text }) => {
			if (chatId === this.chatId) {
				this.appendReply(text);
			}
		});
		await Llm.addListener('downloadProgress', ({ progress }) => this.progress.set(progress));
		await Llm.addListener('availabilityChange', () => void this.refresh().catch(() => undefined));
	}

	private appendReply(chunk: string): void {
		this.messages.update((list) => {
			const last = list.at(-1);
			return last?.role === 'assistant'
				? [...list.slice(0, -1), { ...last, text: last.text + chunk }]
				: list;
		});
	}

	/** A reply that never got any text only shows "...": remove it when the message failed. */
	private dropEmptyReply(): void {
		this.messages.update((list) => {
			const last = list.at(-1);
			return last?.role === 'assistant' && !last.text ? list.slice(0, -1) : list;
		});
	}

	/** The final text wins over the streamed chunks, in case a chunk was missed. */
	private setReply(text: string): void {
		this.messages.update((list) => {
			const last = list.at(-1);
			return last?.role === 'assistant' ? [...list.slice(0, -1), { ...last, text }] : list;
		});
	}

	private async run(action: () => Promise<void>): Promise<void> {
		this.busy.set(true);
		this.error.set('');
		try {
			await action();
		} catch (error) {
			this.error.set(messageOf(error));
		} finally {
			this.busy.set(false);
		}
	}
}

function readSettings(): LlmSettings {
	try {
		const saved: unknown = JSON.parse(localStorage.getItem(storageKey) ?? 'null');
		if (saved && typeof saved === 'object') {
			return { ...defaults, ...(saved as Partial<LlmSettings>) };
		}
	} catch {
		// Blocked or broken storage: start from the defaults.
	}
	return { ...defaults };
}
