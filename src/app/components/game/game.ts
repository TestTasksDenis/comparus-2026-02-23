import type { OnDestroy } from '@angular/core';
import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { ModalComponent } from '@app/components/modal/modal';
import type { Cell } from '@app/domain/interfaces/cell.interface';
import { createCells } from '@app/domain/helpers/game.helpers';
import type { GameStatus } from '@app/types/game-status.type';
import type { CellState } from '@app/types/cell-state.type';
import { WIN_SCORE, GRID_SIZE } from '@app/properties/game.properties';
import { timer } from 'rxjs';
import type { Subscription } from 'rxjs';

@Component({
  selector: 'app-game',
  imports: [ReactiveFormsModule, ModalComponent],
  templateUrl: './game.html',
  styleUrl: './game.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GameComponent implements OnDestroy {
  private capturedTimeLimit = 1000;
  private timerSub: Subscription | null = null;
  protected readonly winScore = WIN_SCORE;
  protected readonly cells = signal<Cell[]>(createCells());
  protected readonly rows = computed<Cell[][]>(() => {
    const cells = this.cells();
    const result: Cell[][] = [];
    for (let i = 0; i < GRID_SIZE; i++) {
      result.push(cells.slice(i * GRID_SIZE, (i + 1) * GRID_SIZE));
    }
    return result;
  });
  protected readonly playerScore = signal(0);
  protected readonly computerScore = signal(0);
  protected readonly gameStatus = signal<GameStatus>('idle');
  protected readonly winner = signal<'player' | 'computer' | null>(null);

  protected readonly timeLimitControl = new FormControl<number>(1000, {
    nonNullable: true,
    validators: [Validators.min(100), Validators.max(10000)],
  });

  ngOnDestroy(): void {
    this.clearTimer();
  }

  protected startGame(): void {
    this.clearTimer();

    if (this.timeLimitControl.valid) {
      this.capturedTimeLimit = this.timeLimitControl.value;
    }
    this.timeLimitControl.disable();

    this.cells.set(createCells());
    this.playerScore.set(0);
    this.computerScore.set(0);
    this.winner.set(null);
    this.gameStatus.set('playing');

    this.highlightNextCell();
  }

  protected onCellClick(cell: Cell): void {
    if (this.gameStatus() !== 'playing' || cell.state !== 'yellow') return;
    this.clearTimer();
    this.playerScores(cell.id);
  }

  protected getCellClasses(cell: Cell): string {
    const base =
      'w-full aspect-square rounded transition-all duration-100 ' +
      'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-1 focus-visible:ring-offset-gray-900';

    switch (cell.state) {
      case 'blue':
        return `${base} bg-blue-500 hover:bg-blue-400 cursor-pointer focus-visible:ring-blue-300`;
      case 'yellow':
        return `${base} bg-yellow-400 cursor-pointer cell-active focus-visible:ring-yellow-300`;
      case 'green':
        return `${base} bg-green-500 cursor-default focus-visible:ring-green-300`;
      case 'red':
        return `${base} bg-red-500 cursor-default focus-visible:ring-red-300`;
    }
  }

  protected getCellAriaLabel(cell: Cell, rowIndex: number, colIndex: number): string {
    const stateLabel: Record<CellState, string> = {
      blue: 'empty',
      yellow: 'active — click now',
      green: 'player scored',
      red: 'computer scored',
    };
    return `Row ${rowIndex + 1}, column ${colIndex + 1}: ${stateLabel[cell.state]}`;
  }

  protected closeModal(): void {
    this.gameStatus.set('idle');
  }

  private highlightNextCell(): void {
    if (this.gameStatus() !== 'playing') return;

    const blueCells = this.cells().filter((c) => c.state === 'blue');
    if (blueCells.length === 0) {
      this.endGame();
      return;
    }

    const randomCell = blueCells[Math.floor(Math.random() * blueCells.length)];
    this.cells.update((cells) =>
      cells.map((c) => (c.id === randomCell.id ? { ...c, state: 'yellow' as CellState } : c)),
    );

    this.timerSub = timer(this.capturedTimeLimit).subscribe(() => {
      this.computerScores(randomCell.id);
    });
  }

  private playerScores(cellId: number): void {
    this.cells.update((cells) =>
      cells.map((c) => (c.id === cellId ? { ...c, state: 'green' as CellState } : c)),
    );
    this.playerScore.update((s) => s + 1);

    if (this.playerScore() >= WIN_SCORE) {
      this.winner.set('player');
      this.endGame();
    } else {
      this.highlightNextCell();
    }
  }

  private computerScores(cellId: number): void {
    this.cells.update((cells) =>
      cells.map((c) => (c.id === cellId ? { ...c, state: 'red' as CellState } : c)),
    );
    this.computerScore.update((s) => s + 1);

    if (this.computerScore() >= WIN_SCORE) {
      this.winner.set('computer');
      this.endGame();
    } else {
      this.highlightNextCell();
    }
  }

  private endGame(): void {
    this.clearTimer();
    if (!this.winner()) {
      const pScore = this.playerScore();
      const cScore = this.computerScore();
      this.winner.set(pScore >= cScore ? 'player' : 'computer');
    }
    this.timeLimitControl.enable();
    this.gameStatus.set('finished');
  }

  private clearTimer(): void {
    this.timerSub?.unsubscribe();
    this.timerSub = null;
  }
}
