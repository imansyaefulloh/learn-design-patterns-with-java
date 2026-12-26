public class DiskStorage implements Storage {

    private int free;

    public DiskStorage(int megabytes) {
        this.free = megabytes;
    }

    @Override
    public String name() {
        return "USB disk";
    }

    @Override
    public int freeMegabytes() {
        return free;
    }

    @Override
    public void save(Document document) {
        free -= document.megabytes();
        System.out.println("  copied " + document.name());
    }
}
