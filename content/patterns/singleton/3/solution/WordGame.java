public class WordGame {

    private final String player;

    public WordGame(String player) {
        this.player = player;
    }

    public void showRules() {
        System.out.println(player + " reads: one point per letter, real words only.");
    }

    public void play(String word) {
        int points = WordList.getInstance().contains(word) ? word.length() : 0;
        System.out.println(player + " plays " + word + ": " + points + " points");
    }
}
