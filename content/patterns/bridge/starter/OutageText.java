public class OutageText {

    public void send(String service) {
        String text = "OUTAGE: " + service + " is down. Please look now.";
        System.out.println("SMS (" + text.length() + " characters): " + text);
    }
}
