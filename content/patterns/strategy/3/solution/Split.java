import java.util.List;

/** One way to share a bill. The shares always add up to the total. */
public interface Split {

    /** Returns one share in cents for each order, in the same sequence. */
    List<Integer> shares(List<Order> orders);
}
