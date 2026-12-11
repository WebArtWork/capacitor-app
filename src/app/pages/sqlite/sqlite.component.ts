import { Component, inject, signal } from '@angular/core';
import { FormField, form, required, submit } from '@angular/forms/signals';
import { Sqlite } from '@wawjs/capacitor-sqlite';
import { NotesService } from '../../feature/notes/notes.service';
import { PlatformService } from '../../feature/platform/platform.service';
import { messageOf } from '../../feature/platform/platform.utils';
import type { CheckResult } from '../../feature/sqlite-check/sqlite-check.interface';
import { runSqliteChecks } from '../../feature/sqlite-check/sqlite-check.utils';

@Component({
	selector: 'app-sqlite',
	imports: [FormField],
	templateUrl: './sqlite.component.html',
	host: { class: 'flex flex-col gap-4' },
})
export class SqliteComponent {
	readonly notes = inject(NotesService);
	private readonly _platform = inject(PlatformService);

	readonly noteModel = signal({ text: '' });
	readonly noteForm = form(this.noteModel, (path) => {
		required(path.text, { message: 'Write a note first' });
	});

	readonly checks = signal<CheckResult[]>([]);
	readonly checking = signal(false);
	readonly checkError = signal('');

	constructor() {
		void this.notes.load();
	}

	add(event: Event): void {
		event.preventDefault();
		void submit(this.noteForm, async (field) => {
			await this.notes.add(field().value().text.trim());
			this.noteModel.set({ text: '' });
			this.noteForm().reset();
		});
	}

	async runChecks(): Promise<void> {
		this.checking.set(true);
		this.checkError.set('');
		this.checks.set([]);
		try {
			this.checks.set(await runSqliteChecks(Sqlite, this._platform.supportsEncryption));
		} catch (error) {
			this.checkError.set(messageOf(error));
		} finally {
			this.checking.set(false);
		}
	}
}
