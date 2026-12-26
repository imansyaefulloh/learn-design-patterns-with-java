class Blog {
    private final Newsletter newsletter = new Newsletter();
    private final SearchIndex searchIndex = new SearchIndex();
    private final Statistics statistics = new Statistics();

    void publish(String title) {
        System.out.println("Published: " + title);
        newsletter.announce(title);
        searchIndex.add(title);
        statistics.countPost();
    }
}
