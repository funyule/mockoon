import { AsyncPipe } from '@angular/common';
import { Component, HostListener, OnInit, inject } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { Environment } from '@mockoon/commons';
import { NgbToast } from '@ng-bootstrap/ng-bootstrap';
import { Observable, from, tap } from 'rxjs';
import { EnvironmentCallbacksComponent } from 'src/renderer/app/components/environment-callbacks/environment-callbacks.component';
import { EnvironmentDatabucketsComponent } from 'src/renderer/app/components/environment-databuckets/environment-databuckets.component';
import { EnvironmentHeadersComponent } from 'src/renderer/app/components/environment-headers/environment-headers.component';
import { EnvironmentLogsComponent } from 'src/renderer/app/components/environment-logs/environment-logs.component';
import { EnvironmentProxyComponent } from 'src/renderer/app/components/environment-proxy/environment-proxy.component';
import { EnvironmentRoutesComponent } from 'src/renderer/app/components/environment-routes/environment-routes.component';
import { EnvironmentSettingsComponent } from 'src/renderer/app/components/environment-settings/environment-settings.component';
import { FooterComponent } from 'src/renderer/app/components/footer/footer.component';
import { HeaderComponent } from 'src/renderer/app/components/header/header.component';
import { EnvironmentsMenuComponent } from 'src/renderer/app/components/menus/environments-menu/environments-menu.component';
import { SvgComponent } from 'src/renderer/app/components/svg/svg.component';
import { ViewsNameType } from 'src/renderer/app/models/store.model';
import { Toast } from 'src/renderer/app/models/toasts.model';
import { AppQuitService } from 'src/renderer/app/services/app-quit.services';
import { EnvironmentsService } from 'src/renderer/app/services/environments.service';
import { LoggerService } from 'src/renderer/app/services/logger-service';
import { MainApiListenerService } from 'src/renderer/app/services/main-api-listener.service';
import { MainApiService } from 'src/renderer/app/services/main-api.service';
import { ServerService } from 'src/renderer/app/services/server.service';
import { SettingsService } from 'src/renderer/app/services/settings.service';
import { ToastsService } from 'src/renderer/app/services/toasts.service';
import { UIService } from 'src/renderer/app/services/ui.service';
import { Store } from 'src/renderer/app/stores/store';
import { environment } from 'src/renderer/environments/environment';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  imports: [
    NgbToast,
    EnvironmentsMenuComponent,
    HeaderComponent,
    EnvironmentRoutesComponent,
    EnvironmentDatabucketsComponent,
    EnvironmentCallbacksComponent,
    EnvironmentHeadersComponent,
    EnvironmentLogsComponent,
    EnvironmentProxyComponent,
    EnvironmentSettingsComponent,
    FooterComponent,
    AsyncPipe,
    SvgComponent
  ]
})
export class AppComponent implements OnInit {
  private environmentsService = inject(EnvironmentsService);
  private store = inject(Store);
  private toastService = inject(ToastsService);
  private uiService = inject(UIService);
  private mainApiListenerService = inject(MainApiListenerService);
  private settingsService = inject(SettingsService);
  private appQuitService = inject(AppQuitService);
  private title = inject(Title);
  private serverService = inject(ServerService);
  private mainApiService = inject(MainApiService);
  private loggerService = inject(LoggerService);
  public activeEnvironment$: Observable<Environment>;
  public activeView$: Observable<ViewsNameType>;
  public scrollToBottom = this.uiService.scrollToBottom;
  public toasts$: Observable<Toast[]>;
  public os: string;

  @HostListener('document:keydown', ['$event'])
  public globalKeyListener(event: KeyboardEvent) {
    if (
      ((event.ctrlKey && this.os !== 'darwin') ||
        (event.metaKey && this.os === 'darwin')) &&
      event.key.toLowerCase() === 'p'
    ) {
      event.preventDefault();
      this.uiService.openModal('commandPalette');
    }
  }

  ngOnInit() {
    this.settingsService.monitorSettings().subscribe();
    this.settingsService.loadSettings().subscribe();
    this.settingsService.saveSettings().subscribe();
    this.environmentsService.loadEnvironments().subscribe();
    this.environmentsService.saveEnvironments().subscribe();
    this.environmentsService.listenServerTransactions().subscribe();
    this.appQuitService.init().subscribe();
    this.mainApiListenerService.init();
    this.serverService.init();

    this.loggerService.logMessage('info', 'INITIALIZING_APP');

    from(this.mainApiService.invoke('APP_GET_OS'))
      .pipe(
        tap((os) => {
          this.os = os;
        })
      )
      .subscribe();

    this.activeEnvironment$ = this.store.selectActiveEnvironment().pipe(
      tap((activeEnvironment) => {
        this.title.setTitle(
          `${environment.production ? '' : ' [DEV]'}Mockoon${
            activeEnvironment ? ' - ' + activeEnvironment.name : ''
          }`
        );
      })
    );
    this.activeView$ = this.store.select('activeView');
    this.toasts$ = this.store.select('toasts');
  }

  /**
   * Pass remove event to toast service
   */
  public removeToast(toastUUID: string) {
    this.toastService.removeToast(toastUUID);
  }

  /**
   * Execute the toast action and remove the toast
   */
  public executeToastAction(event: MouseEvent, toast: Toast) {
    event.stopPropagation();
    toast.action?.action();
    this.removeToast(toast.UUID);
  }
}
