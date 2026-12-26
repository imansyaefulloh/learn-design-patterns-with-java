import java.util.HashSet;
import java.util.Set;

public class Hero {

    private int health = 100;
    private String room = "village";
    private Set<String> keys = new HashSet<>();

    public int getHealth() {
        return health;
    }

    public void setHealth(int health) {
        this.health = health;
    }

    public String getRoom() {
        return room;
    }

    public void setRoom(String room) {
        this.room = room;
    }

    public Set<String> getKeys() {
        return keys;
    }

    @Override
    public String toString() {
        return "at the " + room + ", health " + health + ", keys " + keys;
    }
}
