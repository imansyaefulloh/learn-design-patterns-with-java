public record Sum(Formula left, Formula right) implements Formula {

    @Override
    public int calculate() {
        return left.calculate() + right.calculate();
    }

    @Override
    public String print() {
        return "(" + left.print() + " + " + right.print() + ")";
    }
}
