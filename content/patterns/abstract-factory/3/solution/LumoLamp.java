public record LumoLamp(String room) implements Lamp {

    @Override
    public void switchOn() {
        System.out.println("Lumo lamp in the " + room + ": on, warm white");
    }
}
