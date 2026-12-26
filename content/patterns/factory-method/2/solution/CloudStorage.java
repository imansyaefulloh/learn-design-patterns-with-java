public class CloudStorage implements Storage {

    private final String account;
    private int free = 100;

    public CloudStorage(String account) {
        this.account = account;
    }

    @Override
    public String name() {
        return "cloud account " + account;
    }

    @Override
    public int freeMegabytes() {
        return free;
    }

    @Override
    public void save(Document document) {
        free -= document.megabytes();
        System.out.println("  uploaded " + document.name());
    }
}
