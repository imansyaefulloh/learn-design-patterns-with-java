public class EmailChannel implements Channel {

    private final String address;

    public EmailChannel(String address) {
        this.address = address;
    }

    @Override
    public void deliver(String title, String body) {
        System.out.println("To: " + address);
        System.out.println("Subject: " + title);
        System.out.println(body);
    }
}
