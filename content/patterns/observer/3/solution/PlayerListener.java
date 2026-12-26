/** Hears what happens to a player. Override only the events you care about. */
public interface PlayerListener {

    default void coinFound(Player player) {
    }

    default void scoreChanged(Player player) {
    }
}
