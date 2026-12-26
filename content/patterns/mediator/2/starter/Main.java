public class Main {

    public static void main(String[] args) {
        Lamp lamp = new Lamp();
        Heating heating = new Heating();
        Door door = new Door(lamp, heating);
        Window window = new Window(heating);

        window.open();
        door.lock();
        window.close();
        door.unlock();
    }
}
