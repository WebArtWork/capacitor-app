import type { Routes } from '@angular/router';

export const routes: Routes = [
	{
		path: '',
		title: 'Capacitor plugins demo',
		loadComponent: () => import('./pages/home/home.component').then((m) => m.HomeComponent),
	},
	{
		path: 'sqlite',
		title: 'SQLite | Capacitor plugins demo',
		loadComponent: () => import('./pages/sqlite/sqlite.component').then((m) => m.SqliteComponent),
	},
	{
		path: 'msauth',
		title: 'Microsoft sign-in | Capacitor plugins demo',
		loadComponent: () => import('./pages/msauth/msauth.component').then((m) => m.MsauthComponent),
	},
	{
		path: 'google-maps',
		title: 'Google Maps | Capacitor plugins demo',
		loadComponent: () => import('./pages/maps/maps.component').then((m) => m.MapsComponent),
	},
	{
		path: 'llm',
		title: 'Language model | Capacitor plugins demo',
		loadComponent: () => import('./pages/chat/chat.component').then((m) => m.ChatComponent),
	},
	{ path: '**', redirectTo: '' },
];
