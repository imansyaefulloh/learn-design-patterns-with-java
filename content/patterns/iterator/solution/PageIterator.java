import java.util.Iterator;
import java.util.List;
import java.util.NoSuchElementException;

/** Remembers one position in the history, and loads a page only when it's needed. */
public class PageIterator implements Iterator<Transaction> {

    private final BankApi bank;
    private int nextPage = 0;
    private int index = 0;
    private List<Transaction> current;

    public PageIterator(BankApi bank) {
        this.bank = bank;
    }

    @Override
    public boolean hasNext() {
        boolean pageFinished = current == null || (index == current.size() && !current.isEmpty());
        if (pageFinished) {
            current = bank.loadPage(nextPage);
            nextPage++;
            index = 0;
        }
        return index < current.size();
    }

    @Override
    public Transaction next() {
        if (!hasNext()) {
            throw new NoSuchElementException("No more transactions");
        }
        Transaction transaction = current.get(index);
        index++;
        return transaction;
    }
}
