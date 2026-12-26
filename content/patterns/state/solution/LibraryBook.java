/** Passes every action to its current state, and remembers the state that follows. */
public class LibraryBook {

    private final String title;
    private BookState state = new Available();

    public LibraryBook(String title) {
        this.title = title;
    }

    public void borrow() {
        state = state.borrow(title);
    }

    public void giveBack() {
        state = state.giveBack(title);
    }

    public void reserve() {
        state = state.reserve(title);
    }
}
