import { Service, signal } from '@angular/core';
import { Capacitor } from '@capacitor/core';
import { MsAuthPlugin, type BaseOptions } from '@wawjs/capacitor-msauth';
import { messageOf } from '../platform/platform.utils';
import type { MsauthSettings, SignedInAccount } from './msauth.interface';

const storageKey = 'msauth-settings';
const defaults: MsauthSettings = { clientId: '', tenant: 'common', scopes: 'User.Read' };

/** Microsoft sign-in through @wawjs/capacitor-msauth, with the app registration typed in by the tester. */
@Service()
export class MsauthService {
	readonly settings = signal<MsauthSettings>(readSettings());
	readonly account = signal<SignedInAccount | null>(null);
	readonly error = signal('');
	readonly busy = signal(false);

	save(settings: MsauthSettings): void {
		this.settings.set(settings);
		try {
			localStorage.setItem(storageKey, JSON.stringify(settings));
		} catch {
			// Storage can be blocked (private windows, some webviews); the settings still apply now.
		}
	}

	async login(): Promise<void> {
		await this.run(async () => {
			const settings = this.settings();
			const result = await MsAuthPlugin.login({
				...this.baseOptions(),
				scopes: settings.scopes.split(/\s+/).filter(Boolean),
			});
			this.account.set({
				username: result.account?.username ?? '',
				tenantId: result.account?.tenantId ?? '',
				scopes: result.scopes,
				expiresOn: result.expiresOn,
			});
		});
	}

	async logout(): Promise<void> {
		await this.run(async () => {
			await MsAuthPlugin.logout(this.baseOptions());
			this.account.set(null);
		});
	}

	private baseOptions(): BaseOptions {
		const { clientId, tenant } = this.settings();
		return {
			clientId: clientId.trim(),
			tenant: tenant.trim() || 'common',
			redirectUri: redirectUri(),
		};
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

/**
 * On the web and in Electron the popup lands on a blank page, registered as a single-page application
 * redirect URI. Android and iOS build their `msauth://` redirect URI themselves.
 */
function redirectUri(): string | undefined {
	const platform = Capacitor.getPlatform();
	return platform === 'web' || platform === 'electron'
		? `${location.origin}/redirect.html`
		: undefined;
}

function readSettings(): MsauthSettings {
	try {
		const saved: unknown = JSON.parse(localStorage.getItem(storageKey) ?? 'null');
		if (saved && typeof saved === 'object') {
			return { ...defaults, ...(saved as Partial<MsauthSettings>) };
		}
	} catch {
		// Blocked or broken storage: start from the defaults.
	}
	return { ...defaults };
}
