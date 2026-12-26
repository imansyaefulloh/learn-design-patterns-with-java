interface ImageSource {
    byte[] imageOf(String region);
}

class Satellite implements ImageSource {
    @Override
    public byte[] imageOf(String region) {
        System.out.println("Asking the satellite for " + region + " ($2)");
        return new byte[1_000_000];
    }
}

class FireWarning {
    private final ImageSource images;

    FireWarning(ImageSource images) {
        this.images = images;
    }

    boolean smokeAbove(String region) {
        return images.imageOf(region)[0] > 100;
    }
}
