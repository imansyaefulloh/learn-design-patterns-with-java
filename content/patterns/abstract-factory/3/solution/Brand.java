/** Creates devices that understand each other. */
public interface Brand {

    Lamp createLamp(String room);

    Sensor createSensor(Lamp lamp);
}
