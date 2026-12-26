class Photo {
    private int angle = 0;
    private int brightness = 50;

    void rotate(int degrees) {
        angle += degrees;
    }

    void brighten(int amount) {
        brightness += amount;
    }
}

class EditorScreen {
    private final Photo photo = new Photo();

    void onRotateClicked() {
        photo.rotate(90);
    }

    void onBrighterClicked() {
        photo.brighten(10);
    }
}
