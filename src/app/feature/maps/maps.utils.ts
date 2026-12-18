import type { Marker, MarkerIcon } from '@wawjs/capacitor-google-maps';
import type { Place, PlaceKind } from './maps.interface';

const pinColors: Record<Exclude<PlaceKind, 'sight'>, string> = {
	cafe: '#B3261E',
	shop: '#157F3B',
};

/** A star drawn as SVG, to show that SVG icons render natively on Android and iOS. */
const sightIcon: MarkerIcon = {
	svg:
		'<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24">' +
		'<path fill="#256EFF" stroke="#FFFFFF" stroke-width="1.5" ' +
		'd="M12 2l3 6.5 7 .8-5.2 4.8 1.4 7L12 17.6 5.8 21l1.4-7L2 9.3l7-.8z"/></svg>',
	size: { width: 32, height: 32 },
	anchor: { x: 0.5, y: 0.5 },
};

export function iconFor(kind: PlaceKind): MarkerIcon {
	if (kind === 'sight') {
		return sightIcon;
	}
	return { pin: { background: pinColors[kind], glyph: kind === 'cafe' ? 'C' : 'S' } };
}

/** One marker per place; the place itself rides along as the marker's data. */
export function toMarkers(places: Place[]): Marker<Place>[] {
	return places.map((place) => ({
		id: place.id,
		position: { lat: place.lat, lng: place.lng },
		title: place.name,
		icon: iconFor(place.kind),
		data: place,
	}));
}
