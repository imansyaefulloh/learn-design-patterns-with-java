public class CloudBackup extends BackupJob {

    @Override
    protected Storage openStorage() {
        return new CloudStorage("family");
    }
}
