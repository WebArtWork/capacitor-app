import { Service, signal } from '@angular/core';
import { Sqlite, type SqliteDatabase } from '@wawjs/capacitor-sqlite';
import { messageOf } from '../platform/platform.utils';
import type { Note } from './notes.interface';

/** Notes kept in a SQLite database, to show that data survives a restart of the app. */
@Service()
export class NotesService {
	readonly notes = signal<Note[]>([]);
	readonly error = signal('');
	readonly loading = signal(true);
	private database?: Promise<SqliteDatabase>;

	async load(): Promise<void> {
		this.loading.set(true);
		try {
			const db = await this.open();
			this.notes.set(
				await db.query<Note>(
					'SELECT id, text, created_at AS createdAt FROM notes ORDER BY id DESC',
				),
			);
			this.error.set('');
		} catch (error) {
			this.error.set(messageOf(error));
		} finally {
			this.loading.set(false);
		}
	}

	async add(text: string): Promise<void> {
		await this.change('INSERT INTO notes (text, created_at) VALUES (?, ?)', [text, Date.now()]);
	}

	async remove(id: number): Promise<void> {
		await this.change('DELETE FROM notes WHERE id = ?', [id]);
	}

	private async change(sql: string, params: (string | number)[]): Promise<void> {
		try {
			const db = await this.open();
			await db.run(sql, params);
		} catch (error) {
			this.error.set(messageOf(error));
			return;
		}
		await this.load();
	}

	private open(): Promise<SqliteDatabase> {
		this.database ??= Sqlite.open({
			name: 'notes',
			migrations: [
				{
					version: 1,
					statements: [
						'CREATE TABLE notes (id INTEGER PRIMARY KEY, text TEXT NOT NULL, created_at INTEGER NOT NULL)',
					],
				},
			],
		}).catch((error: unknown) => {
			this.database = undefined;
			throw error;
		});
		return this.database;
	}
}
