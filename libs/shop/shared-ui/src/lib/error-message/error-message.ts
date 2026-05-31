import {
  ChangeDetectionStrategy,
  Component,
  input,
  output,
} from '@angular/core';

@Component({
  selector: 'shop-error-message',
  templateUrl: './error-message.html',
  styleUrl: './error-message.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ErrorMessage {
  readonly title = input('Error');
  readonly message = input<string>('Something went wrong');
  readonly showRetry = input(true);
  readonly retry = output<void>();
}
