public class RemoteControl {

    private final Robot robot;
    private final Shelf shelf;

    private String lastAction = "";
    private int lastNumber = 0;

    public RemoteControl(Robot robot, Shelf shelf) {
        this.robot = robot;
        this.shelf = shelf;
    }

    public void right(int steps) {
        robot.move(steps, 0);
        lastAction = "right";
        lastNumber = steps;
    }

    public void down(int steps) {
        robot.move(0, steps);
        lastAction = "down";
        lastNumber = steps;
    }

    public void take(int boxes) {
        shelf.take(boxes);
        lastAction = "take";
        lastNumber = boxes;
    }

    /** Only knows the very last action. */
    public void undo() {
        System.out.print("Undo: ");
        if (lastAction.equals("right")) {
            robot.move(-lastNumber, 0);
        } else if (lastAction.equals("down")) {
            robot.move(0, -lastNumber);
        } else if (lastAction.equals("take")) {
            shelf.putBack(lastNumber);
        } else {
            System.out.println("nothing to undo");
        }
        lastAction = "";
    }
}
