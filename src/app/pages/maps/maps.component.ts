import {
	Component,
	type ElementRef,
	type OnDestroy,
	inject,
	signal,
	viewChild,
} from '@angular/core';
import { FormField, form } from '@angular/forms/signals';
import { MapsService } from '../../feature/maps/maps.service';
import { PlatformService } from '../../feature/platform/platform.service';

@Component({
	selector: 'app-maps',
	imports: [FormField],
	templateUrl: './maps.component.html',
	host: { class: 'flex flex-col gap-4' },
})
export class MapsComponent implements OnDestroy {
	readonly maps = inject(MapsService);
	readonly platform = inject(PlatformService);
	readonly webMap = this.platform.name === 'web' || this.platform.name === 'electron';
	readonly settingsModel = signal({ ...this.maps.settings() });
	readonly settingsForm = form(this.settingsModel);
	readonly keyMissing = signal(false);
	private readonly mapElement = viewChild.required<ElementRef<HTMLElement>>('map');

	async show(event: Event): Promise<void> {
		event.preventDefault();
		const settings = this.settingsModel();
		this.keyMissing.set(!this.maps.keyInManifest && !settings.apiKey.trim());
		if (this.keyMissing()) {
			return;
		}
		this.maps.save(settings);
		await this.maps.show(this.mapElement().nativeElement);
	}

	ngOnDestroy(): void {
		void this.maps.hide();
	}
}
