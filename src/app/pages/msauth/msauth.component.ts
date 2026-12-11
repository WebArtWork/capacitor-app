import { Component, inject, signal } from '@angular/core';
import { FormField, form, required } from '@angular/forms/signals';
import { MsauthService } from '../../feature/msauth/msauth.service';

@Component({
	selector: 'app-msauth',
	imports: [FormField],
	templateUrl: './msauth.component.html',
	host: { class: 'flex flex-col gap-4' },
})
export class MsauthComponent {
	readonly msauth = inject(MsauthService);
	readonly origin = location.origin;
	readonly settingsModel = signal({ ...this.msauth.settings() });
	readonly settingsForm = form(this.settingsModel, (path) => {
		required(path.clientId, { message: 'Enter the application (client) ID' });
	});

	async login(event: Event): Promise<void> {
		event.preventDefault();
		this.settingsForm.clientId().markAsTouched();
		if (this.settingsForm().invalid()) {
			return;
		}
		this.msauth.save(this.settingsModel());
		await this.msauth.login();
	}
}
