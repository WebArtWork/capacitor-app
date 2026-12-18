import { Service, signal } from '@angular/core';
import { Capacitor } from '@capacitor/core';
import { GoogleMap, type GoogleMapInstance } from '@wawjs/capacitor-google-maps';
import { messageOf } from '../platform/platform.utils';
import { center, places } from './maps.data';
import type { MapsSettings, Place } from './maps.interface';
import { toMarkers } from './maps.utils';

const storageKey = 'maps-settings';
const defaults: MapsSettings = { apiKey: '', mapId: '' };

/** One demo map through @wawjs/capacitor-google-maps, with the key typed in by the tester. */
@Service()
export class MapsService {
	readonly settings = signal<MapsSettings>(readSettings());
	readonly ready = signal(false);
	readonly busy = signal(false);
	readonly error = signal('');
	readonly selected = signal<Place | null>(null);
	/** Android reads the key from its manifest, so the page does not ask for one there. */
	readonly keyInManifest = Capacitor.getPlatform() === 'android';
	private map: GoogleMapInstance<Place> | null = null;

	save(settings: MapsSettings): void {
		this.settings.set(settings);
		try {
			localStorage.setItem(storageKey, JSON.stringify(settings));
		} catch {
			// Storage can be blocked (private windows, some webviews); the settings still apply now.
		}
	}

	async show(element: HTMLElement): Promise<void> {
		await this.hide();
		this.busy.set(true);
		this.error.set('');
		try {
			const { apiKey, mapId } = this.settings();
			const map = await GoogleMap.create<Place>({
				id: 'demo',
				element,
				apiKey: apiKey.trim() || undefined,
				options: {
					camera: { target: center, zoom: 14 },
					mapId: mapId.trim() || undefined,
					controls: { zoom: true, compass: true },
				},
				markerLayout: { clustering: { radius: 60, maxZoom: 15 }, sameSpot: true },
			});
			this.map = map;
			map.on('markerClick', ({ marker }) => this.selected.set(marker.data ?? null));
			map.on('click', () => this.selected.set(null));
			map.on('iconError', ({ markerId, message }) => this.error.set(`${markerId}: ${message}`));
			await map.setMarkers(toMarkers(places));
			this.ready.set(true);
		} catch (error) {
			this.error.set(messageOf(error));
		} finally {
			this.busy.set(false);
		}
	}

	async showAll(): Promise<void> {
		await this.map?.fitBounds(
			{
				southwest: {
					lat: Math.min(...places.map((p) => p.lat)),
					lng: Math.min(...places.map((p) => p.lng)),
				},
				northeast: {
					lat: Math.max(...places.map((p) => p.lat)),
					lng: Math.max(...places.map((p) => p.lng)),
				},
			},
			{ padding: 40, animate: true },
		);
	}

	async hide(): Promise<void> {
		const map = this.map;
		this.map = null;
		this.ready.set(false);
		this.selected.set(null);
		if (map) {
			try {
				await map.destroy();
			} catch (error) {
				this.error.set(messageOf(error));
			}
		}
	}
}

function readSettings(): MapsSettings {
	try {
		const saved: unknown = JSON.parse(localStorage.getItem(storageKey) ?? 'null');
		if (saved && typeof saved === 'object') {
			return { ...defaults, ...(saved as Partial<MapsSettings>) };
		}
	} catch {
		// Blocked or broken storage: start from the defaults.
	}
	return { ...defaults };
}
