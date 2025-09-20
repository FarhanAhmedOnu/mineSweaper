import { Cell } from './Cell.js';

export class Board {
    constructor(rows, cols, mineCount) {
        this.rows = rows;
        this.cols = cols;
        this.mineCount = mineCount;
        this.grid = this.createGrid();
        this.placeMines();
        this.calculateAdjacentMines();
    }

    createGrid() {
        const grid = [];
        for (let r = 0; r < this.rows; r++) {
            grid[r] = [];
            for (let c = 0; c < this.cols; c++) {
                grid[r][c] = new Cell(r, c);
            }
        }
        return grid;
    }

    placeMines() {
        let minesPlaced = 0;
        while (minesPlaced < this.mineCount) {
            const row = Math.floor(Math.random() * this.rows);
            const col = Math.floor(Math.random() * this.cols);
            const cell = this.grid[row][col];

            if (!cell.isMine) {
                cell.isMine = true;
                minesPlaced++;
            }
        }
    }

    calculateAdjacentMines() {
        for (let r = 0; r < this.rows; r++) {
            for (let c = 0; c < this.cols; c++) {
                if (this.grid[r][c].isMine) continue;
                let count = 0;
                this.getNeighbors(r, c).forEach(neighbor => {
                    if (neighbor.isMine) {
                        count++;
                    }
                });
                this.grid[r][c].adjacentMines = count;
            }
        }
    }

    getNeighbors(row, col) {
        const neighbors = [];
        for (let rOffset = -1; rOffset <= 1; rOffset++) {
            for (let cOffset = -1; cOffset <= 1; cOffset++) {
                if (rOffset === 0 && cOffset === 0) continue;
                const r = row + rOffset;
                const c = col + cOffset;
                if (r >= 0 && r < this.rows && c >= 0 && c < this.cols) {
                    neighbors.push(this.grid[r][c]);
                }
            }
        }
        return neighbors;
    }
}