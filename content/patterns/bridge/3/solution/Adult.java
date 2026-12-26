public class Adult implements Visitor {

    @Override
    public String name() {
        return "adult";
    }

    @Override
    public int priceFor(int normalCents) {
        return normalCents;
    }
}
