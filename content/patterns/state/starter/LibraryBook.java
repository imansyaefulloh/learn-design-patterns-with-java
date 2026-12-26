public class LibraryBook {

    private final String title;
    private String state = "available";

    public LibraryBook(String title) {
        this.title = title;
    }

    public void borrow() {
        if (state.equals("available")) {
            state = "borrowed";
            System.out.println(title + ": enjoy reading");
        } else if (state.equals("borrowed")) {
            System.out.println(title + ": someone else has it");
        } else if (state.equals("reserved")) {
            state = "borrowed";
            System.out.println(title + ": picked up by the person who reserved it");
        }
    }

    public void giveBack() {
        if (state.equals("borrowed")) {
            state = "available";
            System.out.println(title + ": thank you, back on the shelf");
        } else {
            System.out.println(title + ": it isn't borrowed");
        }
    }

    public void reserve() {
        if (state.equals("available")) {
            state = "reserved";
            System.out.println(title + ": waiting at the desk for you");
        } else if (state.equals("borrowed")) {
            System.out.println(title + ": sorry, only books on the shelf can be reserved");
        } else {
            System.out.println(title + ": already reserved");
        }
    }
}
