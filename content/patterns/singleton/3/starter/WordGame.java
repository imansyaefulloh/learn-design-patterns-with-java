public class WordGame {

    private final String player;
    private final WordList words = new WordList();

    public WordGame(String player) {
        this.player = player;
    }

    public void showRules() {
        System.out.println(player + " reads: one point per letter, real words only.");
    }

    public void play(String word) {
        int points = words.contains(word) ? word.length() : 0;
        System.out.println(player + " plays " + word + ": " + points + " points");
    }
}
