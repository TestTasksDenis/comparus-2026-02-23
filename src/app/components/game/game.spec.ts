import type { ComponentFixture } from '@angular/core/testing';
import { TestBed } from '@angular/core/testing';
import type { Cell } from '@app/domain/interfaces/cell.interface';
import { WIN_SCORE } from '@app/properties/game.properties';
import { Subscription } from 'rxjs';
import { GameComponent } from './game';

describe('GameComponent', () => {
  let fixture: ComponentFixture<GameComponent>;
  let component: GameComponent;

  beforeEach(async () => {
    vi.useFakeTimers();

    await TestBed.configureTestingModule({
      imports: [GameComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(GameComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  function cells(): Cell[] {
    return component['cells']();
  }

  function clickStart(): void {
    fixture.nativeElement.querySelector('button').click();
    fixture.detectChanges();
  }

  function yellowCell(): Cell {
    const cell = cells().find((c) => c.state === 'yellow');
    if (!cell) throw new Error('No yellow cell found');
    return cell;
  }

  function clickYellowCell(): void {
    component['onCellClick'](yellowCell());
  }

  function finishGameViaTimeout(): void {
    vi.advanceTimersByTime(WIN_SCORE * 1000);
    fixture.detectChanges();
  }

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('initial state', () => {
    it('should have idle game status', () => {
      expect(component['gameStatus']()).toBe('idle');
    });

    it('should have zero player score', () => {
      expect(component['playerScore']()).toBe(0);
    });

    it('should have zero computer score', () => {
      expect(component['computerScore']()).toBe(0);
    });

    it('should have all 100 cells in blue state', () => {
      expect(cells().length).toBe(100);
      expect(cells().every((c) => c.state === 'blue')).toBe(true);
    });

    it('should render 100 cell buttons in the grid', () => {
      const grid = fixture.nativeElement.querySelector(
        '[aria-label="Game grid — click the highlighted yellow cell to score"]',
      );
      expect(grid.querySelectorAll('button').length).toBe(100);
    });

    it('should show the hint paragraph', () => {
      expect(fixture.nativeElement.querySelector('p.text-center')?.textContent).toContain(
        'Set the time limit',
      );
    });

    it('should show "Start" in the start button', () => {
      expect(fixture.nativeElement.querySelector('button').textContent?.trim()).toBe('Start');
    });

    it('should have time limit control enabled', () => {
      expect(component['timeLimitControl'].enabled).toBe(true);
    });
  });

  describe('startGame()', () => {
    it('should set game status to playing', () => {
      clickStart();
      expect(component['gameStatus']()).toBe('playing');
      finishGameViaTimeout();
    });

    it('should reset player score to 0', () => {
      component['playerScore'].set(5);
      clickStart();
      expect(component['playerScore']()).toBe(0);
      finishGameViaTimeout();
    });

    it('should reset computer score to 0', () => {
      component['computerScore'].set(3);
      clickStart();
      expect(component['computerScore']()).toBe(0);
      finishGameViaTimeout();
    });

    it('should disable the time limit control', () => {
      clickStart();
      expect(component['timeLimitControl'].disabled).toBe(true);
      finishGameViaTimeout();
    });

    it('should disable the start button', () => {
      clickStart();
      expect(fixture.nativeElement.querySelector('button').disabled).toBe(true);
      finishGameViaTimeout();
    });

    it('should show "In progress…" in the start button', () => {
      clickStart();
      expect(fixture.nativeElement.querySelector('button').textContent?.trim()).toBe('In progress…');
      finishGameViaTimeout();
    });

    it('should highlight exactly one yellow cell', () => {
      clickStart();
      expect(cells().filter((c) => c.state === 'yellow').length).toBe(1);
      finishGameViaTimeout();
    });

    it('should reset all cells on restart', () => {
      clickStart();
      finishGameViaTimeout();
      clickStart();
      const staleStateCells = cells().filter((c) => c.state === 'red' || c.state === 'green');
      expect(staleStateCells.length).toBe(0);
      finishGameViaTimeout();
    });
  });

  describe('onCellClick()', () => {
    it('should not score when game is not playing', () => {
      component['onCellClick']({ id: 0, state: 'yellow' } satisfies Cell);
      expect(component['playerScore']()).toBe(0);
    });

    it('should not score when cell is not yellow', () => {
      clickStart();
      const blue = cells().find((c) => c.state === 'blue');
      if (!blue) throw new Error('No blue cell found');
      component['onCellClick'](blue);
      expect(component['playerScore']()).toBe(0);
      finishGameViaTimeout();
    });

    it('should increment player score on yellow cell click', () => {
      clickStart();
      clickYellowCell();
      expect(component['playerScore']()).toBe(1);
      finishGameViaTimeout();
    });

    it('should mark the clicked cell green', () => {
      clickStart();
      const clicked = yellowCell();
      clickYellowCell();
      expect(cells().find((c) => c.id === clicked.id)?.state).toBe('green');
      finishGameViaTimeout();
    });

    it('should highlight a new yellow cell after player scores', () => {
      clickStart();
      clickYellowCell();
      expect(cells().filter((c) => c.state === 'yellow').length).toBe(1);
      finishGameViaTimeout();
    });
  });

  describe('computer scoring', () => {
    it('should mark the active cell red after the time limit expires', () => {
      clickStart();
      const active = yellowCell();
      vi.advanceTimersByTime(1000);
      expect(cells().find((c) => c.id === active.id)?.state).toBe('red');
      finishGameViaTimeout();
    });

    it('should increment computer score when the time limit expires', () => {
      clickStart();
      vi.advanceTimersByTime(1000);
      expect(component['computerScore']()).toBe(1);
      finishGameViaTimeout();
    });

    it('should highlight a new yellow cell after computer scores', () => {
      clickStart();
      vi.advanceTimersByTime(1000);
      expect(cells().filter((c) => c.state === 'yellow').length).toBe(1);
      finishGameViaTimeout();
    });
  });

  describe('player wins', () => {
    beforeEach(() => {
      clickStart();
      Array.from({ length: WIN_SCORE }).forEach(() => {
        clickYellowCell();
      });
    });

    it('should set winner to player', () => {
      expect(component['winner']()).toBe('player');
    });

    it('should set game status to finished', () => {
      expect(component['gameStatus']()).toBe('finished');
    });

    it('should re-enable the time limit control', () => {
      expect(component['timeLimitControl'].enabled).toBe(true);
    });

    it('should show the modal', () => {
      fixture.detectChanges();
      expect(fixture.nativeElement.querySelector('app-modal')).toBeTruthy();
    });
  });

  describe('computer wins', () => {
    beforeEach(() => {
      clickStart();
      vi.advanceTimersByTime(WIN_SCORE * 1000);
    });

    it('should set winner to computer', () => {
      expect(component['winner']()).toBe('computer');
    });

    it('should set game status to finished', () => {
      expect(component['gameStatus']()).toBe('finished');
    });

    it('should re-enable the time limit control', () => {
      expect(component['timeLimitControl'].enabled).toBe(true);
    });

    it('should show the modal', () => {
      fixture.detectChanges();
      expect(fixture.nativeElement.querySelector('app-modal')).toBeTruthy();
    });
  });

  describe('closeModal()', () => {
    it('should reset game status to idle', () => {
      component['gameStatus'].set('finished');
      component['closeModal']();
      expect(component['gameStatus']()).toBe('idle');
    });
  });

  describe('ngOnDestroy()', () => {
    it('should unsubscribe the active timer on destroy', () => {
      clickStart();
      const sub = component['timerSub'];
      if (sub) {
        const spy = vi.spyOn(sub, 'unsubscribe');
        fixture.destroy();
        expect(spy).toHaveBeenCalled();
      } else {
        expect(sub).toBeInstanceOf(Subscription);
      }
    });
  });
});
