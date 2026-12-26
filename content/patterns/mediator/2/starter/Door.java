public class Door {

    private final Lamp lamp;
    private final Heating heating;

    public Door(Lamp lamp, Heating heating) {
        this.lamp = lamp;
        this.heating = heating;
    }

    public void lock() {
        System.out.println("Door locked, everybody is out");
        lamp.turnOff();
        heating.set(false);
    }

    public void unlock() {
        System.out.println("Door unlocked, somebody is home");
        heating.set(true);
    }
}
