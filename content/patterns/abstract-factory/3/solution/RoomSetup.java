public class RoomSetup {

    private final Brand brand;

    public RoomSetup(Brand brand) {
        this.brand = brand;
    }

    /** Installs a lamp and a sensor, and tries them out. */
    public void addRoom(String room) {
        Lamp lamp = brand.createLamp(room);
        Sensor sensor = brand.createSensor(lamp);
        sensor.motion();
    }
}
