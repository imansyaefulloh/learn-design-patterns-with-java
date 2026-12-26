/** What is bought. Knows the normal price, and asks the visitor for the real one. */
public abstract class Ticket {

    private final Visitor visitor;

    protected Ticket(Visitor visitor) {
        this.visitor = visitor;
    }

    protected abstract String name();

    protected abstract int normalCents();

    public void print() {
        int cents = visitor.priceFor(normalCents());
        System.out.printf("%s, %s: $%d.%02d%n", name(), visitor.name(), cents / 100, cents % 100);
    }
}
