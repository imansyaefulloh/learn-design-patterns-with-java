public record Statue(String name, int weightInKg) implements Exhibit {

    @Override
    public int valueInDollars() {
        return 20 * weightInKg;
    }

    @Override
    public String careTask() {
        return weightInKg > 500 ? "check the floor" : "dust weekly";
    }
}
