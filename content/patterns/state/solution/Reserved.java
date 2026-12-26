public class Reserved implements BookState {

    @Override
    public BookState borrow(String title) {
        System.out.println(title + ": picked up by the person who reserved it");
        return new Borrowed();
    }

    @Override
    public BookState giveBack(String title) {
        System.out.println(title + ": it isn't borrowed");
        return this;
    }

    @Override
    public BookState reserve(String title) {
        System.out.println(title + ": already reserved");
        return this;
    }
}
