import { Component, inject } from '@angular/core';
import { SettingsService } from 'src/renderer/app/services/settings.service';
import { UIService } from 'src/renderer/app/services/ui.service';

@Component({
  selector: 'app-welcome-modal',
  templateUrl: './welcome-modal.component.html'
})
export class WelcomeModalComponent {
  private settingsService = inject(SettingsService);
  private uiService = inject(UIService);

  public close() {
    this.uiService.closeModal('welcome');
    this.settingsService.updateSettings({ welcomeShown: true });
  }
}
