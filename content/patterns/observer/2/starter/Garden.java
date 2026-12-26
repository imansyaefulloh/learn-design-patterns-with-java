public class Garden {

    private final MoistureSensor sensor;
    private final Pump pump;
    private final Phone phone;
    private int last = -1;

    public Garden(MoistureSensor sensor, Pump pump, Phone phone) {
        this.sensor = sensor;
        this.pump = pump;
        this.phone = phone;
    }

    /** Has to be called all the time, just in case something has changed. */
    public void check() {
        int moisture = sensor.read();
        if (moisture != last) {
            last = moisture;
            pump.react(moisture);
            phone.show(moisture);
        }
    }
}
