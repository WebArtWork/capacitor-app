import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { App } from './app/app.component';
import { setupSqlite } from './app/feature/sqlite/sqlite.setup';

setupSqlite();

bootstrapApplication(App, appConfig).catch((err) => console.error(err));
