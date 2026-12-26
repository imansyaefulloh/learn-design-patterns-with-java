import java.util.ArrayList;
import java.util.List;

/** Knows all bidders and the rules. Bidders talk only to the room. */
public class AuctionRoom {

    private final List<Bidder> bidders = new ArrayList<>();
    private int highestBid = 0;

    public Bidder join(String name, int limit) {
        Bidder bidder = new Bidder(name, limit, this);
        bidders.add(bidder);
        return bidder;
    }

    public void placeBid(Bidder from, int amount) {
        if (amount <= highestBid) {
            System.out.println(from.name() + " can't bid " + amount + ", the highest bid is " + highestBid);
            return;
        }
        System.out.println(from.name() + " bids " + amount);
        highestBid = amount;
        for (Bidder bidder : bidders) {
            if (bidder != from) {
                bidder.hear(from.name(), amount);
            }
        }
    }
}
