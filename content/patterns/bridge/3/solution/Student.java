public class Student implements Visitor {

    @Override
    public String name() {
        return "student";
    }

    @Override
    public int priceFor(int normalCents) {
        return normalCents / 2;
    }
}
