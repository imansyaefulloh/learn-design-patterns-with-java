public class TenCard implements Ticket {

    @Override
    public String name() {
        return "Ten visits, adult";
    }

    @Override
    public int cents() {
        return 5000;
    }
}
