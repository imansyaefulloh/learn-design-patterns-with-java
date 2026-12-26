class PhotoUpload {
    private final Archive archive;

    PhotoUpload(Archive archive) {
        this.archive = archive;
    }

    void finished(String fileName) {
        System.out.println("Uploaded: " + fileName);
        archive.store(fileName);
    }
}

class Archive {
    void store(String fileName) {
        System.out.println("Stored in 2024/" + fileName);
    }
}
