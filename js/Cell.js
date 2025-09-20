export class Cell {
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