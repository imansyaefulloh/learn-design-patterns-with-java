public record NordhusSensor(Lamp lamp) implements Sensor {

    @Override
    public void motion() {
        System.out.println("Nordhus sensor: somebody is here");
        lamp.switchOn();
    }
}
