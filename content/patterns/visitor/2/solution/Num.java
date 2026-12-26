public record Num(int value) implements Formula {

    @Override
    public <R> R accept(FormulaVisitor<R> visitor) {
        return visitor.visitNum(this);
    }
}
