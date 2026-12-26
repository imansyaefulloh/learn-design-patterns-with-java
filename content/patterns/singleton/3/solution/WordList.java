import java.util.Set;

/** The one shared word list, loaded when it is needed for the first time. */
public class WordList {

    private final Set<String> words;

    private WordList() {
        // Imagine a file with 300,000 lines here.
        System.out.println("(Loading the word list...)");
        this.words = Set.of("river", "stone", "cloud");
    }

    public static WordList getInstance() {
        return Holder.INSTANCE;
    }

    public boolean contains(String word) {
        return words.contains(word);
    }

    /** Java loads this class on the first call to getInstance(), and only once. */
    private static class Holder {
        private static final WordList INSTANCE = new WordList();
    }
}
