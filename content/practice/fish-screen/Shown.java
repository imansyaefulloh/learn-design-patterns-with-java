class Fish {
    private final String kind;
    private final byte[] picture;
    private int x;
    private int y;

    Fish(String kind, int x, int y) {
        this.kind = kind;
        this.picture = Pictures.load(kind + ".png");
        this.x = x;
        this.y = y;
    }

    void swim() {
        x++;
    }

    void draw(Screen screen) {
        screen.draw(picture, x, y);
    }
}
