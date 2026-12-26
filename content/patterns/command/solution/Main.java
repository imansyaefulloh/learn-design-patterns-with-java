public class Main {

    public static void main(String[] args) {
        Robot robot = new Robot();
        Shelf shelf = new Shelf();
        RemoteControl remote = new RemoteControl();

        remote.run(new MoveRobot(robot, 3, 0));
        remote.run(new MoveRobot(robot, 0, 2));
        remote.run(new TakeBoxes(shelf, 1));

        remote.undo();
        remote.undo();
    }
}
