/** What is bought. Knows the normal price, and asks the customer for the real one. */
public abstract class Ticket {

    private final Customer customer;

    protected Ticket(Customer customer) {
        this.customer = customer;
    }

    protected abstract String name();

    protected abstract int normalCents();

    public void print() {
        int cents = customer.priceFor(normalCents());
        System.out.printf("%s, %s: $%d.%02d%n", name(), customer.name(), cents / 100, cents % 100);
    }
}
