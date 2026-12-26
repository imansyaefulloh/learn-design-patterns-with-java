public class StudentTenCard extends TenCard {

    @Override
    public String name() {
        return "Ten visits, student";
    }

    @Override
    public int cents() {
        return super.cents() / 2;
    }
}
