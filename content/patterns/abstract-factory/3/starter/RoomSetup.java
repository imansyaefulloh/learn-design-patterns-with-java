public class RoomSetup {

    private final String brand;

    public RoomSetup(String brand) {
        this.brand = brand;
    }

    /** Installs a lamp and a sensor, and tries them out. */
    public void addRoom(String room) {
        Lamp lamp;
        if (brand.equals("lumo")) {
            lamp = new LumoLamp(room);
        } else {
            lamp = new NordhusLamp(room);
        }

        Sensor sensor;
        if (brand.equals("lumo")) {
            sensor = new LumoSensor(lamp);
        } else {
            sensor = new NordhusSensor(lamp);
        }

        sensor.motion();
    }
}
