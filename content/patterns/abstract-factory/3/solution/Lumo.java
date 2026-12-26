public class Lumo implements Brand {

    @Override
    public Lamp createLamp(String room) {
        return new LumoLamp(room);
    }

    @Override
    public Sensor createSensor(Lamp lamp) {
        return new LumoSensor(lamp);
    }
}
