import java.util.Set;

public class WordList {

    private final Set<String> words;

    public WordList() {
        // Imagine a file with 300,000 lines here.
        System.out.println("(Loading the word list...)");
        this.words = Set.of("river", "stone", "cloud");
    }

    public boolean contains(String word) {
        return words.contains(word);
    }
}
