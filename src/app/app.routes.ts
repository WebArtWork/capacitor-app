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
	{ path: '**', redirectTo: '' },
];
