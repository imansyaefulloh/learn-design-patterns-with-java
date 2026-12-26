public class Studio {

    private final EpisodePublisher publisher = new EpisodePublisher();

    public void release(String title, int minutes) {
        System.out.println(publisher.publish(title, minutes).message());
    }
}
