public class SoundPlayer {

    public void play(String song) {
        System.out.println("Playing " + song + " at volume " + Settings.INSTANCE.getVolume());
    }
}
