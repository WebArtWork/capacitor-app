import { Component } from '@angular/core';
import { ShellComponent } from './layouts/shell/shell.component';

@Component({
	selector: 'app-root',
	imports: [ShellComponent],
	template: '<app-shell />',
})
export class App {}
