import { AsyncPipe } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { NgbTooltip } from '@ng-bootstrap/ng-bootstrap';
import { BehaviorSubject, Observable, from } from 'rxjs';
import { SvgComponent } from 'src/renderer/app/components/svg/svg.component';
import { UIState } from 'src/renderer/app/models/store.model';
import { EventsService } from 'src/renderer/app/services/events.service';
import { MainApiService } from 'src/renderer/app/services/main-api.service';
import { UIService } from 'src/renderer/app/services/ui.service';
import { Store } from 'src/renderer/app/stores/store';
import { Config } from 'src/renderer/config';

@Component({
  selector: 'app-footer',
  templateUrl: './footer.component.html',
  styleUrls: ['./footer.component.scss'],
  imports: [NgbTooltip, SvgComponent, AsyncPipe]
})
export class FooterComponent implements OnInit {
  private store = inject(Store);
  private eventsService = inject(EventsService);
  private uiService = inject(UIService);
  private mainApiService = inject(MainApiService);

  public updateAvailable$: BehaviorSubject<string | null>;
  public platform$ = from(this.mainApiService.invoke('APP_GET_OS'));
  public uiState$: Observable<UIState>;
  public releaseUrl = Config.releasePublicURL;
  public version = Config.appVersion;

  ngOnInit() {
    this.updateAvailable$ = this.eventsService.updateAvailable$;
    this.uiState$ = this.store.select('uiState');
  }

  /**
   * Apply the update
   */
  public applyUpdate() {
    this.mainApiService.send('APP_APPLY_UPDATE');
  }

  public openChangelogModal() {
    this.uiService.openModal('changelog');
  }
}
