/** Something the kitchen has to do, but not necessarily now. */
public interface KitchenOrder {

    int table();

    void prepare();

    /** Orders that can wait are cooked last. */
    default boolean canWait() {
        return false;
    }
}
