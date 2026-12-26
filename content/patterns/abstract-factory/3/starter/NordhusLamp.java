public record NordhusLamp(String room) implements Lamp {

    @Override
    public void switchOn() {
        System.out.println("Nordhus lamp in the " + room + ": on, 80%");
    }
}
