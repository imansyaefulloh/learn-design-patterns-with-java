/** A way to deliver a message. Knows nothing about why it is sent. */
public interface Channel {

    void deliver(String title, String body);
}
