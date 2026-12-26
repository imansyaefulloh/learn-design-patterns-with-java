public class Main {

    public static void main(String[] args) {
        SoundPlayer player = new SoundPlayer();
        SettingsMenu menu = new SettingsMenu();

        player.play("Title theme");
        menu.changeVolume(20);
        player.play("Forest level");
    }
}
