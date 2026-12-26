/** What a book can do in one particular state. Each action returns the state that follows. */
public interface BookState {

    BookState borrow(String title);

    BookState giveBack(String title);

    BookState reserve(String title);
}
