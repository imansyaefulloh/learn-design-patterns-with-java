/** The settings of the running game. Java creates INSTANCE exactly once. */
public enum Settings {
    INSTANCE;

    private int volume = 70;

    public int getVolume() {
        return volume;
    }

    public void setVolume(int volume) {
        this.volume = Math.clamp(volume, 0, 100);
    }
}
