public class TextChannel implements Channel {

    @Override
    public void deliver(String title, String body) {
        String text = title + ": " + body;
        System.out.println("SMS (" + text.length() + " characters): " + text);
    }
}
