public class Main {

    public static void main(String[] args) {
        RemoteControl remote = new RemoteControl(new Robot(), new Shelf());

        remote.right(3);
        remote.down(2);
        remote.take(1);

        remote.undo();
        remote.undo();
    }
}
