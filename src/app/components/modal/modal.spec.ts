import type { ComponentFixture } from '@angular/core/testing';
import { TestBed } from '@angular/core/testing';
import { ModalComponent } from './modal';

describe('ModalComponent', () => {
  let fixture: ComponentFixture<ModalComponent>;
  let component: ModalComponent;

  function setup(
    winner: 'player' | 'computer',
    playerScore = 7,
    computerScore = 4,
  ): void {
    fixture = TestBed.createComponent(ModalComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('winner', winner);
    fixture.componentRef.setInput('playerScore', playerScore);
    fixture.componentRef.setInput('computerScore', computerScore);
    fixture.detectChanges();
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ModalComponent],
    }).compileComponents();
  });

  it('should create', () => {
    setup('player');
    expect(component).toBeTruthy();
  });

  describe('player wins', () => {
    beforeEach(() => setup('player', 10, 3));

    it('should display "You Win!"', () => {
      expect(fixture.nativeElement.querySelector('#modal-title').textContent?.trim()).toBe(
        'You Win!',
      );
    });

    it('should display "Excellent reflexes!" subtitle', () => {
      expect(fixture.nativeElement.querySelector('p.text-gray-500').textContent?.trim()).toBe(
        'Excellent reflexes!',
      );
    });
  });

  describe('computer wins', () => {
    beforeEach(() => setup('computer', 3, 10));

    it('should display "You Lose!"', () => {
      expect(fixture.nativeElement.querySelector('#modal-title').textContent?.trim()).toBe(
        'You Lose!',
      );
    });

    it('should display "The computer was faster." subtitle', () => {
      expect(fixture.nativeElement.querySelector('p.text-gray-500').textContent?.trim()).toBe(
        'The computer was faster.',
      );
    });
  });

  describe('scores display', () => {
    it('should display player score', () => {
      setup('player', 8, 2);
      const scores = fixture.nativeElement.querySelectorAll('p.tabular-nums');
      expect(scores[0].textContent?.trim()).toBe('8');
    });

    it('should display computer score', () => {
      setup('player', 8, 2);
      const scores = fixture.nativeElement.querySelectorAll('p.tabular-nums');
      expect(scores[1].textContent?.trim()).toBe('2');
    });
  });

  describe('outputs', () => {
    beforeEach(() => setup('player'));

    it('should emit playAgain when "Play Again" button is clicked', () => {
      let emitted = false;
      component.playAgain.subscribe(() => {
        emitted = true;
      });
      fixture.nativeElement.querySelectorAll('button')[0].click();
      expect(emitted).toBe(true);
    });

    it('should emit closed when "Close" button is clicked', () => {
      let emitted = false;
      component.closed.subscribe(() => {
        emitted = true;
      });
      fixture.nativeElement.querySelectorAll('button')[1].click();
      expect(emitted).toBe(true);
    });

    it('should emit closed when the backdrop itself is clicked', () => {
      let emitted = false;
      component.closed.subscribe(() => {
        emitted = true;
      });
      fixture.nativeElement
        .querySelector('div[tabindex="-1"]')
        .dispatchEvent(new MouseEvent('click', { bubbles: true }));
      expect(emitted).toBe(true);
    });

    it('should NOT emit closed when clicking inside the dialog', () => {
      let emitted = false;
      component.closed.subscribe(() => {
        emitted = true;
      });
      fixture.nativeElement
        .querySelector('[role="dialog"]')
        .dispatchEvent(new MouseEvent('click', { bubbles: true }));
      expect(emitted).toBe(false);
    });

    it('should emit closed on Escape keydown on the backdrop', () => {
      let emitted = false;
      component.closed.subscribe(() => {
        emitted = true;
      });
      fixture.nativeElement
        .querySelector('div[tabindex="-1"]')
        .dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
      expect(emitted).toBe(true);
    });
  });

  describe('accessibility', () => {
    beforeEach(() => setup('player'));

    it('should focus the "Play Again" button after init', () => {
      expect(document.activeElement).toBe(fixture.nativeElement.querySelector('button'));
    });

    it('should have role="dialog" on the inner container', () => {
      expect(fixture.nativeElement.querySelector('[role="dialog"]')).toBeTruthy();
    });

    it('should have aria-modal="true"', () => {
      expect(fixture.nativeElement.querySelector('[aria-modal="true"]')).toBeTruthy();
    });

    it('should have aria-labelledby referencing the title element', () => {
      expect(fixture.nativeElement.querySelector('[aria-labelledby="modal-title"]')).toBeTruthy();
      expect(fixture.nativeElement.querySelector('#modal-title')).toBeTruthy();
    });

    it('should have a tabindex on the backdrop for keyboard focus', () => {
      expect(fixture.nativeElement.querySelector('div[tabindex="-1"]')).toBeTruthy();
    });
  });
});
