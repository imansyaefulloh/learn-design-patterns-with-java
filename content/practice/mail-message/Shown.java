record MailMessage(String to, String copyTo, String replyTo,
                   String subject, String text,
                   boolean urgent, boolean confirmReading) {
}

class Office {
    void sendAll(MailServer server) {
        server.send(new MailMessage(
                "ana@example.com", null, null, "Lunch",
                "At noon?", false, false));
        server.send(new MailMessage(
                "all@example.com", null, "it@example.com", "New printer",
                "It works now.", true, false));
    }
}
