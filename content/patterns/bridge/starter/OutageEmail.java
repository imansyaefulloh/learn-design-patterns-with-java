public class OutageEmail {

    public void send(String service) {
        System.out.println("To: team@example.com");
        System.out.println("Subject: OUTAGE");
        System.out.println(service + " is down. Please look now.");
    }
}
