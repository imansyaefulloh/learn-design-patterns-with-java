/** From another company. We can't change this class. */
public class OldPhoneBook {

    private final String[] entries = {"Mina;555-0141", "Joris;555-0187", "Paula;555-0112"};

    public int entryCount() {
        return entries.length;
    }

    /** The first entry has position 1. */
    public String entryAt(int position) {
        return entries[position - 1];
    }
}
