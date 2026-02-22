import type { Cell } from '@app/domain/interfaces/cell.interface';
import { GRID_SIZE } from '@app/properties/game.properties';
import type { CellState } from '@app/types/cell-state.type';

export const createCells = (): Cell[] => {
  return Array.from({ length: GRID_SIZE * GRID_SIZE }, (_, i): { id: number; state: CellState } => ({
    id: i,
    state: 'blue',
  }));
}
