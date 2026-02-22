import type { AfterViewInit, ElementRef} from '@angular/core';
import { ChangeDetectionStrategy, Component, input, output, viewChild, } from '@angular/core';

@Component({
  selector: 'app-modal',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './modal.html',
})
export class ModalComponent implements AfterViewInit {
  private readonly playAgainBtn = viewChild.required<ElementRef<HTMLButtonElement>>('playAgainBtn');
  readonly winner = input.required<'player' | 'computer'>();
  readonly playerScore = input.required<number>();
  readonly computerScore = input.required<number>();
  readonly playAgain = output();
  readonly closed = output();

  ngAfterViewInit(): void {
    this.playAgainBtn().nativeElement.focus();
  }

  protected onOverlayClick(event: MouseEvent): void {
    if (event.target === event.currentTarget) {
      this.closed.emit();
    }
  }
}
