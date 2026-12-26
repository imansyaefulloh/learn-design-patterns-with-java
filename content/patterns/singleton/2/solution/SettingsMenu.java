public class SettingsMenu {

    public void changeVolume(int volume) {
        Settings.INSTANCE.setVolume(volume);
        System.out.println("Menu: volume is now " + Settings.INSTANCE.getVolume());
    }
}
