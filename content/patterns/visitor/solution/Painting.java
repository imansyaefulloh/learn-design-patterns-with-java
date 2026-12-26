public record Painting(String name, int ageInYears) implements Exhibit {

    @Override
    public <R> R accept(ExhibitVisitor<R> visitor) {
        return visitor.visitPainting(this);
    }
}
