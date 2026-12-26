import java.util.ArrayList;
import java.util.List;

public class Bidder {

    private final String name;
    private final int limit;
    private final List<Bidder> others = new ArrayList<>();
    private int highestSeen = 0;

    public Bidder(String name, int limit) {
        this.name = name;
        this.limit = limit;
    }

    public void meet(Bidder other) {
        others.add(other);
    }

    public void bid(int amount) {
        if (amount <= highestSeen) {
            System.out.println(name + " can't bid " + amount + ", the highest bid is " + highestSeen);
            return;
        }
        System.out.println(name + " bids " + amount);
        highestSeen = amount;
        for (Bidder other : others) {
            other.hear(name, amount);
        }
    }

    private void hear(String bidder, int amount) {
        highestSeen = amount;
        String reaction = amount < limit ? "is still interested" : "gives up";
        System.out.println("  " + name + " hears " + bidder + "'s bid and " + reaction);
    }
}
