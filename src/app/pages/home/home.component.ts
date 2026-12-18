import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PlatformService } from '../../feature/platform/platform.service';

@Component({
	selector: 'app-home',
	imports: [RouterLink],
	templateUrl: './home.component.html',
	host: { class: 'flex flex-col gap-4' },
})
export class HomeComponent {
	readonly platform = inject(PlatformService);
	readonly plugins = [
		{
			name: '@wawjs/capacitor-sqlite',
			path: '/sqlite',
			text: 'One SQLite API on Android, iOS, the web and Electron, with migrations, transactions and optional encryption.',
		},
		{
			name: '@wawjs/capacitor-google-maps',
			path: '/google-maps',
			text: 'Google Maps with SVG and pin markers, clusters and places on the same spot: the native map on Android and iOS, the Maps JavaScript API on the web and in Electron.',
		},
		{
			name: '@wawjs/capacitor-llm',
			path: '/llm',
			text: 'Chat with a language model: Gemini Nano on Android, Apple Foundation Models on iOS, Ollama in Electron, or any OpenAI-compatible server.',
		},
		{
			name: '@wawjs/capacitor-msauth',
			path: '/msauth',
			text: 'Sign in with a Microsoft account through MSAL on Android and iOS, and MSAL.js on the web and in Electron.',
		},
	];
}
