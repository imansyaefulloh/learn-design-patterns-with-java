import java.util.Iterator;
import java.util.NoSuchElementException;

/** Lets you walk through the old phone book with an ordinary for loop. */
public class PhoneBookAdapter implements Iterable<Contact> {

    private final OldPhoneBook book;

    public PhoneBookAdapter(OldPhoneBook book) {
        this.book = book;
    }

    @Override
    public Iterator<Contact> iterator() {
        return new Iterator<>() {
            private int position = 1;

            @Override
            public boolean hasNext() {
                return position <= book.entryCount();
            }

            @Override
            public Contact next() {
                if (!hasNext()) {
                    throw new NoSuchElementException();
                }
                String[] parts = book.entryAt(position++).split(";");
                return new Contact(parts[0], parts[1]);
            }
        };
    }
}
