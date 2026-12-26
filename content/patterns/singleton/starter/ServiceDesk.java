public class ServiceDesk {

    private final String name;
    private final TicketDispenser dispenser = new TicketDispenser();

    public ServiceDesk(String name) {
        this.name = name;
    }

    public void welcome(String visitor) {
        System.out.println(visitor + " at " + name + " gets number " + dispenser.nextNumber());
    }
}
