public record Painting(String name, int ageInYears) implements Exhibit {

    @Override
    public int valueInDollars() {
        return 1000 + 50 * ageInYears;
    }

    @Override
    public String careTask() {
        return "keep out of sunlight";
    }
}
