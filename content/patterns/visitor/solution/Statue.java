public record Statue(String name, int weightInKg) implements Exhibit {

    @Override
    public <R> R accept(ExhibitVisitor<R> visitor) {
        return visitor.visitStatue(this);
    }
}
