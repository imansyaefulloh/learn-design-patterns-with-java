public class MoveRobot implements Command {

    private final Robot robot;
    private final int columns;
    private final int rows;

    public MoveRobot(Robot robot, int columns, int rows) {
        this.robot = robot;
        this.columns = columns;
        this.rows = rows;
    }

    @Override
    public void execute() {
        robot.move(columns, rows);
    }

    @Override
    public void undo() {
        robot.move(-columns, -rows);
    }
}
