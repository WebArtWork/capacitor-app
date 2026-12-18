import { Component, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { PlatformService } from '../../feature/platform/platform.service';

/** The app frame: a header, one scrolling content region and the navigation (bottom on phones). */
@Component({
	selector: 'app-shell',
	imports: [RouterOutlet, RouterLink, RouterLinkActive],
	templateUrl: './shell.component.html',
	styleUrl: './shell.component.scss',
})
export class ShellComponent {
	readonly platform = inject(PlatformService);
	readonly dark = signal(document.documentElement.dataset['mode'] === 'dark');
	readonly links = [
		{ path: '/', label: 'Home', exact: true },
		{ path: '/sqlite', label: 'SQLite', exact: false },
		{ path: '/google-maps', label: 'Maps', exact: false },
		{ path: '/llm', label: 'Chat', exact: false },
		{ path: '/msauth', label: 'Microsoft', exact: false },
	];

	toggleMode(): void {
		const dark = !this.dark();
		this.dark.set(dark);
		if (dark) {
			document.documentElement.dataset['mode'] = 'dark';
		} else {
			delete document.documentElement.dataset['mode'];
		}
		try {
			localStorage.setItem('mode', dark ? 'dark' : 'light');
		} catch {
			// Blocked storage: the mode still applies until the app closes.
		}
	}
}
