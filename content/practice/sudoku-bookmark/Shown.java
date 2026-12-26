class Sudoku {
    int[] cells = new int[81];
    int mistakes = 0;

    void enter(int cell, int number) {
        cells[cell] = number;
    }
}

class SudokuGame {
    private final Sudoku sudoku = new Sudoku();
    private int[] savedCells;
    private int savedMistakes;

    void setBookmark() {
        savedCells = sudoku.cells.clone();
        savedMistakes = sudoku.mistakes;
    }

    void backToBookmark() {
        sudoku.cells = savedCells.clone();
        sudoku.mistakes = savedMistakes;
    }
}
