public class Robot {

    private int column = 0;
    private int row = 0;

    public void move(int columns, int rows) {
        column += columns;
        row += rows;
        System.out.println("Robot is at " + column + "," + row);
    }
}
