import { Board } from './Board.js';

export class Game {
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
        this.revealedCount = 0;
        this.board = null;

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
        cell.element.addEventListener('click', () => this.handleCellClick(cell));
        cell.element.addEventListener('contextmenu', (e) => {
            e.preventDefault();
            this.handleCellRightClick(cell);
        });

        if (this.isTouchDevice) {
            cell.element.addEventListener('touchstart', (e) => {
                e.preventDefault();
                this.touchTimeout = setTimeout(() => {
                    this.handleCellRightClick(cell);
                    this.touchTimeout = null;
                }, 500);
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
        this.board.getNeighbors(cell.row, cell.col).forEach(neighbor => {
            if (!neighbor.isRevealed && !neighbor.isFlagged) {
                const wasRevealed = neighbor.isRevealed;
                neighbor.reveal();
                if (!wasRevealed) {
                    this.revealedCount++;
                    if (neighbor.adjacentMines === 0) {
                        this.revealNeighbors(neighbor);
                    }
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
        if (this.revealedCount >= totalNonMineCells) {
            this.endGame(true);
        }
    }

    endGame(isWin) {
        this.gameOver = true;
        this.resetTimer();
        this.messageElement.textContent = isWin ? 'You Win! 😎' : 'Game Over! 😵';
        this.messageElement.classList.remove('hidden');

        this.board.grid.forEach(row => row.forEach(cell => {
            if (cell.isMine) cell.reveal();
        }));
    }
}