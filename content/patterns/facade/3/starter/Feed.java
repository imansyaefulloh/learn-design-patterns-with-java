import java.util.HashSet;
import java.util.Set;

public class Feed {

    private final Set<String> episodes = new HashSet<>();

    /** Returns 0 if it worked, and 1 if the episode is already there. */
    public int add(String sound, String transcript) {
        if (!episodes.add(sound)) {
            return 1;
        }
        System.out.println("  Feed: " + sound + " with " + transcript);
        return 0;
    }
}
