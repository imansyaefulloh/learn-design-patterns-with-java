interface Player {
    void play(String song, int volumePercent);
}

class Jukebox {
    private final Player player;

    Jukebox(Player player) {
        this.player = player;
    }

    void coinInserted(String song) {
        player.play(song, 80);
    }
}

/** From a library. */
class MegaSound {
    void load(String fileName) { /* ... */ }

    /** From 0.0 to 1.0. */
    void setLoudness(double loudness) { /* ... */ }

    void start() { /* ... */ }
}
