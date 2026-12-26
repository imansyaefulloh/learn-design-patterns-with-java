public class Adult implements Customer {

    @Override
    public String name() {
        return "adult";
    }

    @Override
    public int priceFor(int normalCents) {
        return normalCents;
    }
}
