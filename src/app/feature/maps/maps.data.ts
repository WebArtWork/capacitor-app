import type { Place } from './maps.interface';

/** The center of Kamianets-Podilskyi. */
export const center = { lat: 48.6785, lng: 26.5847 };

/**
 * Sample points around the old town, not real addresses. Two share one spot to show how the plugin spreads
 * markers on the same spot, and the rest are close enough to cluster when zoomed out.
 */
export const places: Place[] = [
	{ id: 'fortress', name: 'Fortress', kind: 'sight', lat: 48.6735, lng: 26.5636 },
	{ id: 'bridge', name: 'Castle bridge', kind: 'sight', lat: 48.6748, lng: 26.5682 },
	{ id: 'town-hall', name: 'Town hall', kind: 'sight', lat: 48.6781, lng: 26.5753 },
	{ id: 'cathedral', name: 'Cathedral', kind: 'sight', lat: 48.6792, lng: 26.5779 },
	{ id: 'cafe-square', name: 'Cafe on the square', kind: 'cafe', lat: 48.6785, lng: 26.5762 },
	{ id: 'shop-square', name: 'Shop on the square', kind: 'shop', lat: 48.6785, lng: 26.5762 },
	{ id: 'cafe-bridge', name: 'Cafe by the new bridge', kind: 'cafe', lat: 48.6821, lng: 26.5868 },
	{ id: 'market', name: 'Market', kind: 'shop', lat: 48.6847, lng: 26.5895 },
	{ id: 'park', name: 'Park', kind: 'sight', lat: 48.6869, lng: 26.5951 },
];
