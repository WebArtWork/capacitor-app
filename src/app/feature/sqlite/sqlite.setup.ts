import { configureWeb } from '@wawjs/capacitor-sqlite';

/**
 * On the web the plugin runs SQLite in a worker. Angular builds workers only from app code, so this
 * app creates it. `sqlite3.wasm` is copied next to the worker by the assets in angular.json.
 */
export function setupSqlite(): void {
	configureWeb({
		createWorker: () =>
			new Worker(new URL('./sqlite.worker', import.meta.url), {
				type: 'module',
				name: 'wawjs-sqlite',
			}),
	});
}
