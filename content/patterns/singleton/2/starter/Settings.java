public class Settings {

    private int volume = 70;

    public int getVolume() {
        return volume;
    }

    public void setVolume(int volume) {
        this.volume = Math.clamp(volume, 0, 100);
    }
}
