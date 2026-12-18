import { describe, expect, it } from 'vitest';
import { places } from './maps.data';
import { iconFor, toMarkers } from './maps.utils';

describe('toMarkers', () => {
	it('makes one marker per place with a unique id and the place as data', () => {
		const markers = toMarkers(places);
		expect(markers).toHaveLength(places.length);
		expect(new Set(markers.map((marker) => marker.id)).size).toBe(places.length);
		expect(markers[0].data).toBe(places[0]);
		expect(markers[0].position).toEqual({ lat: places[0].lat, lng: places[0].lng });
	});
});

describe('iconFor', () => {
	it('draws sights as SVG and the rest as pins', () => {
		expect('svg' in iconFor('sight')).toBe(true);
		expect(iconFor('cafe')).toEqual({ pin: { background: '#B3261E', glyph: 'C' } });
	});
});
