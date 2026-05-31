import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'shop-loading-spinner',
  templateUrl: './loading-spinner.html',
  styleUrl: './loading-spinner.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LoadingSpinner {
  readonly message = input<string>();
}
