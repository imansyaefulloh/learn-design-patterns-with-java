import java.util.HashSet;
import java.util.Set;

public class Hero {

    private int health = 100;
    private String room = "village";
    private Set<String> keys = new HashSet<>();

    public void enter(String newRoom) {
        room = newRoom;
    }

    public void take(String key) {
        keys.add(key);
    }

    public void fall() {
        health = 0;
    }

    public Checkpoint save() {
        return new Checkpoint(health, room, Set.copyOf(keys));
    }

    public void restore(Checkpoint checkpoint) {
        health = checkpoint.health;
        room = checkpoint.room;
        keys = new HashSet<>(checkpoint.keys);
    }

    @Override
    public String toString() {
        return "at the " + room + ", health " + health + ", keys " + keys;
    }

    /** Everything needed to go back. Only Hero can look inside. */
    public static final class Checkpoint {

        private final int health;
        private final String room;
        private final Set<String> keys;

        private Checkpoint(int health, String room, Set<String> keys) {
            this.health = health;
            this.room = room;
            this.keys = keys;
        }
    }
}
