public record Person(String name, int hours) implements Member {

    @Override
    public int headcount() {
        return 1;
    }
}
