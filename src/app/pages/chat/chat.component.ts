import { Component, type OnInit, inject, signal } from '@angular/core';
import { FormField, form, required } from '@angular/forms/signals';
import type { Backend } from '@wawjs/capacitor-llm';
import { LlmService } from '../../feature/llm/llm.service';
import { describeAvailability, formatSize } from '../../feature/llm/llm.utils';

@Component({
	selector: 'app-chat',
	imports: [FormField],
	templateUrl: './chat.component.html',
	host: { class: 'flex flex-col gap-4' },
})
export class ChatComponent implements OnInit {
	readonly llm = inject(LlmService);
	readonly describe = describeAvailability;
	readonly formatSize = formatSize;
	readonly backends: { value: Backend; label: string }[] = [
		{ value: 'auto', label: 'Auto: the device model, else the server' },
		{ value: 'device', label: 'Device model only' },
		{ value: 'server', label: 'Server only' },
	];
	readonly settingsModel = signal({ ...this.llm.settings() });
	readonly settingsForm = form(this.settingsModel);
	readonly tokenModel = signal({ token: this.llm.token() });
	readonly tokenForm = form(this.tokenModel);
	readonly promptModel = signal({ text: '' });
	readonly promptForm = form(this.promptModel, (path) => {
		required(path.text, { message: 'Write a message' });
	});
	readonly confirmInstall = signal(false);

	ngOnInit(): void {
		void this.llm.check();
	}

	async apply(event: Event): Promise<void> {
		event.preventDefault();
		this.llm.token.set(this.tokenModel().token);
		await this.llm.apply(this.settingsModel());
	}

	async send(event: Event): Promise<void> {
		event.preventDefault();
		this.promptForm.text().markAsTouched();
		if (this.promptForm().invalid() || this.llm.generating()) {
			return;
		}
		const text = this.promptModel().text.trim();
		this.promptModel.set({ text: '' });
		this.promptForm.text().reset();
		await this.llm.send(text);
	}

	async install(): Promise<void> {
		this.confirmInstall.set(false);
		await this.llm.installRuntime();
	}
}
