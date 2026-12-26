public interface Storage {

    String name();

    int freeMegabytes();

    void save(Document document);
}
