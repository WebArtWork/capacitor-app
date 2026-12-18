export interface MapsSettings {
	/** Maps SDK for iOS or Maps JavaScript API key. Android reads its key from the manifest. */
	apiKey: string;
	/** Map ID for advanced markers on the web and in Electron; empty uses Google's DEMO_MAP_ID. */
	mapId: string;
}

export type PlaceKind = 'sight' | 'cafe' | 'shop';

export interface Place {
	id: string;
	name: string;
	kind: PlaceKind;
	lat: number;
	lng: number;
}
