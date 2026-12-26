public record Product(Formula left, Formula right) implements Formula {

    @Override
    public <R> R accept(FormulaVisitor<R> visitor) {
        return visitor.visitProduct(this);
    }
}
