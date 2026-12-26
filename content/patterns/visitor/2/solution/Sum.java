public record Sum(Formula left, Formula right) implements Formula {

    @Override
    public <R> R accept(FormulaVisitor<R> visitor) {
        return visitor.visitSum(this);
    }
}
