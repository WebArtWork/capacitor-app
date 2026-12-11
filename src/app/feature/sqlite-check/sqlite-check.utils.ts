import type { SqliteApi, SqliteDatabase } from '@wawjs/capacitor-sqlite';
import { messageOf } from '../platform/platform.utils';
import type { CheckResult } from './sqlite-check.interface';

type Check = [name: string, run: (db: SqliteDatabase) => Promise<string>];

const checkDatabase = 'self-check';
const encryptedDatabase = 'self-check-encrypted';

/**
 * Runs the same checks on every platform against throwaway databases, so a tester can compare
 * Android, iOS, web and Electron side by side.
 */
export async function runSqliteChecks(
	sqlite: SqliteApi,
	supportsEncryption: boolean,
): Promise<CheckResult[]> {
	const checks: Check[] = [
		['SQLite version', () => sqlite.getSqliteVersion()],
		['Migrations', checkMigrations],
		['Insert and read back', checkInsert],
		['BLOB', checkBlob],
		['Big integer', checkBigInteger],
		['Batch rolls back', checkBatchRollback],
		['Transaction', checkTransaction],
		['Encryption', () => checkEncryption(sqlite, supportsEncryption)],
	];

	await sqlite.deleteDatabase({ name: checkDatabase }).catch(() => undefined);
	const db = await sqlite.open({
		name: checkDatabase,
		migrations: [
			{
				version: 1,
				statements: [
					'CREATE TABLE items (id INTEGER PRIMARY KEY, label TEXT, data BLOB, big INTEGER)',
				],
			},
			{
				version: 2,
				statements: ['ALTER TABLE items ADD COLUMN done INTEGER NOT NULL DEFAULT 0'],
			},
		],
	});
	const results: CheckResult[] = [];
	try {
		for (const [name, run] of checks) {
			try {
				results.push({ name, passed: true, detail: await run(db) });
			} catch (error) {
				results.push({ name, passed: false, detail: messageOf(error) });
			}
		}
	} finally {
		await db.close();
		await sqlite.deleteDatabase({ name: checkDatabase });
	}
	return results;
}

async function checkMigrations(db: SqliteDatabase): Promise<string> {
	const version = await db.getVersion();
	assert(version === 2, `user_version is ${version}`);
	return 'user_version is 2';
}

async function checkInsert(db: SqliteDatabase): Promise<string> {
	const result = await db.run('INSERT INTO items (label) VALUES (?)', ['first']);
	const rows = await db.query<{ label: string }>('SELECT label FROM items WHERE id = ?', [
		result.lastInsertRowId,
	]);
	assert(rows[0]?.label === 'first', 'row not found');
	return `row ${result.lastInsertRowId}`;
}

async function checkBlob(db: SqliteDatabase): Promise<string> {
	const bytes = new Uint8Array([0, 1, 2, 254, 255]);
	await db.run('INSERT INTO items (label, data) VALUES (?, ?)', ['blob', bytes]);
	const rows = await db.query<{ data: unknown }>('SELECT data FROM items WHERE label = ?', [
		'blob',
	]);
	const data = rows[0]?.data;
	assert(data instanceof Uint8Array && data.join() === bytes.join(), 'bytes differ');
	return '5 bytes round trip';
}

async function checkBigInteger(db: SqliteDatabase): Promise<string> {
	await db.execute(`INSERT INTO items (label, big) VALUES ('big', 9007199254740993)`);
	const rows = await db.query<{ big: unknown }>('SELECT big FROM items WHERE label = ?', ['big']);
	const big = rows[0]?.big;
	assert(big === '9007199254740993', `got ${String(big)}`);
	return 'returned as a string';
}

async function checkBatchRollback(db: SqliteDatabase): Promise<string> {
	let failed = false;
	await db
		.batch([
			{ sql: 'INSERT INTO items (label) VALUES (?)', params: ['batch'] },
			{ sql: 'INSERT INTO missing_table VALUES (1)' },
		])
		.catch(() => {
			failed = true;
		});
	assert(failed, 'the batch did not fail');
	const rows = await db.query('SELECT id FROM items WHERE label = ?', ['batch']);
	assert(rows.length === 0, 'the first insert was kept');
	return 'nothing kept';
}

async function checkTransaction(db: SqliteDatabase): Promise<string> {
	const count = await db.transaction(async (transaction) => {
		await transaction.run('UPDATE items SET done = 1');
		const rows = await transaction.query<{ n: number }>(
			'SELECT count(*) AS n FROM items WHERE done = 1',
		);
		return rows[0]?.n ?? 0;
	});
	return `${count} rows updated`;
}

async function checkEncryption(sqlite: SqliteApi, supported: boolean): Promise<string> {
	await sqlite.deleteDatabase({ name: encryptedDatabase }).catch(() => undefined);
	try {
		const first = await sqlite.open({ name: encryptedDatabase, encryptionKey: 'first key' });
		await first.execute('CREATE TABLE secrets (value TEXT)');
		await first.changeEncryptionKey('second key');
		await first.close();
		const reopened = await sqlite.open({ name: encryptedDatabase, encryptionKey: 'second key' });
		await reopened.close();
		assert(supported, 'encryption worked where it should be unavailable');
		return 'encrypted, key changed, reopened';
	} catch (error) {
		const code = (error as { code?: unknown }).code;
		if (!supported && code === 'ENCRYPTION_UNAVAILABLE') {
			return 'not available on this platform (expected)';
		}
		throw error;
	} finally {
		await sqlite.deleteDatabase({ name: encryptedDatabase }).catch(() => undefined);
	}
}

function assert(condition: boolean, message: string): asserts condition {
	if (!condition) {
		throw new Error(message);
	}
}
