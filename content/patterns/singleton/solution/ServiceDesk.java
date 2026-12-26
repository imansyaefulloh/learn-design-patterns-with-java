public class ServiceDesk {

    private final String name;

    public ServiceDesk(String name) {
        this.name = name;
    }

    public void welcome(String visitor) {
        int number = TicketDispenser.getInstance().nextNumber();
        System.out.println(visitor + " at " + name + " gets number " + number);
    }
}
