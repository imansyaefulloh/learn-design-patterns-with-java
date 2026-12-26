public class Main {

    public static void main(String[] args) {
        HomeControl control = new HomeControl(new Lamp(), new Heating());
        Door door = new Door(control);
        Window window = new Window(control);

        window.open();
        door.lock();
        window.close();
        door.unlock();
    }
}
