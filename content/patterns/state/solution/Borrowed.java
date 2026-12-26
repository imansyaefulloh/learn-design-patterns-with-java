public class Borrowed implements BookState {

    @Override
    public BookState borrow(String title) {
        System.out.println(title + ": someone else has it");
        return this;
    }

    @Override
    public BookState giveBack(String title) {
        System.out.println(title + ": thank you, back on the shelf");
        return new Available();
    }

    @Override
    public BookState reserve(String title) {
        System.out.println(title + ": sorry, only books on the shelf can be reserved");
        return this;
    }
}
