// --- Cell Class ---
class Cell {
    constructor(row, col) {
        this.row = row;
        this.col = col;
        this.isMine = false;
        this.isRevealed = false;
        this.isFlagged = false;
        this.adjacentMines = 0;
        this.element = this.createElement();
    }

    createElement() {
        const cell = document.createElement('div');
        cell.classList.add('cell');
        cell.dataset.row = this.row;
        cell.dataset.col = this.col;
        return cell;
    }

    reveal() {
        if (this.isRevealed || this.isFlagged) return;

        this.isRevealed = true;
        this.element.classList.add('revealed');
        this.element.innerHTML = ''; // Clear flag

        if (this.isMine) {
            this.element.innerHTML = '💣';
            this.element.classList.add('mine');
        } else if (this.adjacentMines > 0) {
            this.element.textContent = this.adjacentMines;
            this.element.dataset.count = this.adjacentMines;
        }
    }

    toggleFlag() {
        if (this.isRevealed) return;
        this.isFlagged = !this.isFlagged;
        this.element.innerHTML = this.isFlagged ? '🚩' : '';
    }
}

// --- Board Class ---
class Board {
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

// --- Game Class ---
class Game {
    constructor() {
        this.boardElement = document.getElementById('game-board');
        this.flagCountElement = document.getElementById('flag-count');
        this.timerElement = document.getElementById('timer');
        this.messageElement = document.getElementById('game-over-message');
        this.newGameBtn = document.getElementById('new-game-btn');
        this.difficultySelect = document.getElementById('difficulty');
        
        this.difficultySettings = {
            easy: { rows: 9, cols: 9, mines: 10 },
            medium: { rows: 16, cols: 16, mines: 40 },
            hard: { rows: 16, cols: 30, mines: 99 },
        };

        this.timer = 0;
        this.timerInterval = null;
        this.gameOver = false;
        this.flagsPlaced = 0;

        this.touchTimeout = null;
        this.isTouchDevice = 'ontouchstart' in window;

        this.newGameBtn.addEventListener('click', () => this.start());
        this.start();
    }

    start() {
        const difficulty = this.difficultySelect.value;
        const { rows, cols, mines } = this.difficultySettings[difficulty];
        
        this.board = new Board(rows, cols, mines);
        this.gameOver = false;
        this.flagsPlaced = 0;
        this.revealedCount = 0;
        
        this.resetTimer();
        this.updateFlagCount();
        this.drawBoard();
        this.messageElement.classList.add('hidden');
    }

    drawBoard() {
        this.boardElement.innerHTML = '';
        this.boardElement.style.gridTemplateColumns = `repeat(${this.board.cols}, 1fr)`;
        this.board.grid.forEach(row => {
            row.forEach(cell => {
                this.boardElement.appendChild(cell.element);
                this.addCellEventListeners(cell);
            });
        });
    }

    addCellEventListeners(cell) {
        // For Mouse users
        cell.element.addEventListener('click', () => this.handleCellClick(cell));
        cell.element.addEventListener('contextmenu', (e) => {
            e.preventDefault();
            this.handleCellRightClick(cell);
        });

        // For Touch users
        if (this.isTouchDevice) {
            cell.element.addEventListener('touchstart', (e) => {
                e.preventDefault();
                this.touchTimeout = setTimeout(() => {
                    this.handleCellRightClick(cell);
                    this.touchTimeout = null;
                }, 500); // 500ms for long-press
            });

            cell.element.addEventListener('touchend', (e) => {
                e.preventDefault();
                if (this.touchTimeout) {
                    clearTimeout(this.touchTimeout);
                    this.handleCellClick(cell);
                }
            });
        }
    }

    handleCellClick(cell) {
        if (this.gameOver || cell.isFlagged || cell.isRevealed) return;
        
        if (!this.timerInterval) this.startTimer();

        cell.reveal();

        if (cell.isMine) {
            this.endGame(false);
            return;
        }
        
        this.revealedCount++;

        if (cell.adjacentMines === 0) {
            this.revealNeighbors(cell);
        }

        this.checkWinCondition();
    }

    handleCellRightClick(cell) {
        if (this.gameOver || cell.isRevealed) return;
        
        if (!this.timerInterval) this.startTimer();

        if (cell.isFlagged) {
            this.flagsPlaced--;
        } else {
            if (this.flagsPlaced >= this.board.mineCount) return;
            this.flagsPlaced++;
        }
        cell.toggleFlag();
        this.updateFlagCount();
    }

    revealNeighbors(cell) {
        const neighbors = this.board.getNeighbors(cell.row, cell.col);
        neighbors.forEach(neighbor => {
            if (!neighbor.isRevealed && !neighbor.isFlagged) {
                neighbor.reveal();
                this.revealedCount++;
                if (neighbor.adjacentMines === 0) {
                    this.revealNeighbors(neighbor);
                }
            }
        });
    }

    updateFlagCount() {
        this.flagCountElement.innerHTML = `🚩 ${this.board.mineCount - this.flagsPlaced}`;
    }

    startTimer() {
        this.timer = 0;
        this.timerElement.innerHTML = `⏰ ${this.timer}`;
        this.timerInterval = setInterval(() => {
            this.timer++;
            this.timerElement.innerHTML = `⏰ ${this.timer}`;
        }, 1000);
    }

    resetTimer() {
        clearInterval(this.timerInterval);
        this.timerInterval = null;
        this.timer = 0;
        this.timerElement.innerHTML = `⏰ 0`;
    }

    checkWinCondition() {
        const totalNonMineCells = this.board.rows * this.board.cols - this.board.mineCount;
        if (this.revealedCount === totalNonMineCells) {
            this.endGame(true);
        }
    }

    endGame(isWin) {
        this.gameOver = true;
        clearInterval(this.timerInterval);
        this.timerInterval = null;
        this.messageElement.textContent = isWin ? 'You Win! 😎' : 'Game Over! 😵';
        this.messageElement.classList.remove('hidden');

        // Reveal all mines
        this.board.grid.forEach(row => {
            row.forEach(cell => {
                if (cell.isMine) {
                    cell.reveal();
                }
            });
        });
    }
}

// Initialize the game
document.addEventListener('DOMContentLoaded', () => {
    new Game();
});