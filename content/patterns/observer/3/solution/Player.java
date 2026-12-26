import java.util.ArrayList;
import java.util.List;

/** Collects coins and announces it. Knows nothing about badges. */
public class Player {

    private final String name;
    private final List<PlayerListener> listeners = new ArrayList<>();
    private int score;

    public Player(String name) {
        this.name = name;
    }

    public String name() {
        return name;
    }

    public int score() {
        return score;
    }

    public void addListener(PlayerListener listener) {
        listeners.add(listener);
    }

    public void removeListener(PlayerListener listener) {
        listeners.remove(listener);
    }

    public void findCoin(int points) {
        score += points;
        System.out.println(name + " has " + score + " points");

        // Copies, because a badge leaves the list as soon as it has been given.
        for (PlayerListener listener : List.copyOf(listeners)) {
            listener.coinFound(this);
        }
        for (PlayerListener listener : List.copyOf(listeners)) {
            listener.scoreChanged(this);
        }
    }
}
