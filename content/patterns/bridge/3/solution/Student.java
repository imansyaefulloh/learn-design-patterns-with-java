public class Student implements Customer {

    @Override
    public String name() {
        return "student";
    }

    @Override
    public int priceFor(int normalCents) {
        return normalCents / 2;
    }
}
