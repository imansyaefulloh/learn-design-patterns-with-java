/** Hands out the numbers that visitors wait for. */
public class TicketDispenser {

    private int lastNumber = 0;

    public int nextNumber() {
        lastNumber++;
        return lastNumber;
    }
}
