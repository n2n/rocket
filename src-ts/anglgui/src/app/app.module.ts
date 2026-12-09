import { BrowserModule } from '@angular/platform-browser';
import { NgModule, LOCALE_ID, Injectable } from '@angular/core';

import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { OpModule } from 'src/app/op/op.module';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { UtilModule } from './util/util.module';
import { AppStateService } from './app-state.service';

import localeDeCh from '@angular/common/locales/de-CH';
import { registerLocaleData } from '@angular/common';
import { HTTP_INTERCEPTORS, HttpEvent, HttpHandler, HttpInterceptor, HttpRequest } from '@angular/common/http';
import { Observable } from 'rxjs';
registerLocaleData(localeDeCh);


@Injectable()
export class CsrfInterceptor implements HttpInterceptor {

	private static readonly SAFE_METHODS = ['GET', 'HEAD', 'OPTIONS'];

	constructor(private appState: AppStateService) {}

	intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
		const token = this.appState.csrfToken;
		const headerName = this.appState.csrfTokenHeaderName;

		const isStateChanging = !CsrfInterceptor.SAFE_METHODS.includes(req.method.toUpperCase());

		if (isStateChanging && token && headerName && !req.headers.has(headerName)) {
			req = req.clone({
				headers: req.headers.set(headerName, token)
			});
		}

		return next.handle(req);
	}
}


@NgModule({
	declarations: [
	AppComponent
	],
	imports: [
		BrowserModule,
		BrowserAnimationsModule,
		AppRoutingModule,
		OpModule,
		UtilModule
	],
	providers: [
		{
			provide: LOCALE_ID,
			deps: [ AppStateService ],		// some service handling global settings
			useFactory: (appState: AppStateService) => appState.localeId // returns locale string
		},
		{
			provide: HTTP_INTERCEPTORS,
			useClass: CsrfInterceptor,
			multi: true
		}
	],
	bootstrap: [AppComponent]
})
export class AppModule { }
