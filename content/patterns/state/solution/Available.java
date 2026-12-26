public class Available implements BookState {

    @Override
    public BookState borrow(String title) {
        System.out.println(title + ": enjoy reading");
        return new Borrowed();
    }

    @Override
    public BookState giveBack(String title) {
        System.out.println(title + ": it isn't borrowed");
        return this;
    }

    @Override
    public BookState reserve(String title) {
        System.out.println(title + ": waiting at the desk for you");
        return new Reserved();
    }
}
