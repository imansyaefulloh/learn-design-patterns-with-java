import java.util.Iterator;

/** All transactions, one after another. Pages are an invisible detail. */
public class TransactionHistory implements Iterable<Transaction> {

    private final BankApi bank;

    public TransactionHistory(BankApi bank) {
        this.bank = bank;
    }

    /** A new iterator each time, so every loop starts at the beginning. */
    @Override
    public Iterator<Transaction> iterator() {
        return new PageIterator(bank);
    }
}
