public class PhoneList {

    private final OldPhoneBook book;

    public PhoneList(OldPhoneBook book) {
        this.book = book;
    }

    public void printAll() {
        for (int position = 1; position <= book.entryCount(); position++) {
            String[] parts = book.entryAt(position).split(";");
            System.out.println(parts[0] + ": " + parts[1]);
        }
    }

    public String numberOf(String name) {
        for (int position = 1; position <= book.entryCount(); position++) {
            String[] parts = book.entryAt(position).split(";");
            if (parts[0].equals(name)) {
                return parts[1];
            }
        }
        return "unknown";
    }
}
