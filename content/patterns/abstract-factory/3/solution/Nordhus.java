public class Nordhus implements Brand {

    @Override
    public Lamp createLamp(String room) {
        return new NordhusLamp(room);
    }

    @Override
    public Sensor createSensor(Lamp lamp) {
        return new NordhusSensor(lamp);
    }
}
