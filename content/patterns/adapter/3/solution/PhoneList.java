public class PhoneList {

    private final Iterable<Contact> contacts;

    public PhoneList(Iterable<Contact> contacts) {
        this.contacts = contacts;
    }

    public void printAll() {
        for (Contact contact : contacts) {
            System.out.println(contact.name() + ": " + contact.number());
        }
    }

    public String numberOf(String name) {
        for (Contact contact : contacts) {
            if (contact.name().equals(name)) {
                return contact.number();
            }
        }
        return "unknown";
    }
}
