public record Num(int value) implements Formula {

    @Override
    public int calculate() {
        return value;
    }

    @Override
    public String print() {
        return String.valueOf(value);
    }
}
