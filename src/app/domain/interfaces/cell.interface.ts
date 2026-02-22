import type { CellState } from '@app/types/cell-state.type';

export interface Cell {
  id: number;
  state: CellState;
}
