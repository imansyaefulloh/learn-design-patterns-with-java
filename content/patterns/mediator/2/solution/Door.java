public class Door {

    private final HomeControl control;

    public Door(HomeControl control) {
        this.control = control;
    }

    public void lock() {
        System.out.println("Door locked, everybody is out");
        control.doorLocked();
    }

    public void unlock() {
        System.out.println("Door unlocked, somebody is home");
        control.doorUnlocked();
    }
}
