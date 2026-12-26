public class DiskBackup extends BackupJob {

    @Override
    protected Storage openStorage() {
        return new DiskStorage(2000);
    }
}
