import { Component, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { tap } from 'rxjs';
import { UIService } from 'src/renderer/app/services/ui.service';
import { updateFeedbackAction } from 'src/renderer/app/stores/actions';
import { Store } from 'src/renderer/app/stores/store';

@Component({
  selector: 'app-feedback-modal',
  templateUrl: './feedback-modal.component.html',
  styleUrls: ['./feedback-modal.component.scss'],
  imports: [ReactiveFormsModule]
})
export class FeedbackModalComponent {
  private uiService = inject(UIService);
  private store = inject(Store);

  public feedbackControl = new FormControl<string>('', [
    Validators.required,
    Validators.maxLength(10000),
    Validators.minLength(10)
  ]);

  constructor() {
    this.feedbackControl.setValue(this.store.get('feedback'));

    this.feedbackControl.valueChanges
      .pipe(
        takeUntilDestroyed(),
        tap((feedback) => {
          this.store.update(updateFeedbackAction(feedback));
        })
      )
      .subscribe();
  }

  public close() {
    this.uiService.closeModal('feedback');
  }
}
