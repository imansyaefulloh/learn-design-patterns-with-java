/** Hands out the numbers that visitors wait for. The building has exactly one. */
public class TicketDispenser {

    private static final TicketDispenser INSTANCE = new TicketDispenser();

    private int lastNumber = 0;

    private TicketDispenser() {
    }

    public static TicketDispenser getInstance() {
        return INSTANCE;
    }

    /** Synchronized, so two desks asking at the same moment never get the same number. */
    public synchronized int nextNumber() {
        lastNumber++;
        return lastNumber;
    }
}
