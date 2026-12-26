public class SettingsMenu {

    private final Settings settings = new Settings();

    public void changeVolume(int volume) {
        settings.setVolume(volume);
        System.out.println("Menu: volume is now " + settings.getVolume());
    }
}
