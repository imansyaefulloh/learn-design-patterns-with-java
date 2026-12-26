public record LumoSensor(Lamp lamp) implements Sensor {

    @Override
    public void motion() {
        System.out.println("Lumo sensor: motion");
        lamp.switchOn();
    }
}
