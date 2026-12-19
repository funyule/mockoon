import { AsyncPipe } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { NgbTooltip } from '@ng-bootstrap/ng-bootstrap';
import { Observable } from 'rxjs';
import { SvgComponent } from 'src/renderer/app/components/svg/svg.component';
import { UIState } from 'src/renderer/app/models/store.model';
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
  private uiService = inject(UIService);

  public uiState$: Observable<UIState>;
  public version = Config.appVersion;

  ngOnInit() {
    this.uiState$ = this.store.select('uiState');
  }

  public openChangelogModal() {
    this.uiService.openModal('changelog');
  }
}
