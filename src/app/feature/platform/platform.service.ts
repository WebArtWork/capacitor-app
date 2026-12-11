import { Service } from '@angular/core';
import { Capacitor } from '@capacitor/core';

const labels: Record<string, string> = {
	web: 'Web',
	android: 'Android',
	ios: 'iOS',
	electron: 'Electron',
};

@Service()
export class PlatformService {
	/** 'web', 'android', 'ios' or 'electron'. */
	readonly name = Capacitor.getPlatform();
	readonly label = labels[this.name] ?? this.name;
	/** Where an encryption key works: iOS, and Android because this app adds SQLCipher. */
	readonly supportsEncryption = this.name === 'ios' || this.name === 'android';
}
