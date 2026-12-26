public class Main {

    public static void main(String[] args) {
        LibraryBook book = new LibraryBook("Moby Dick");

        book.giveBack();
        book.reserve();
        book.reserve();
        book.borrow();
        book.borrow();
        book.giveBack();
    }
}
