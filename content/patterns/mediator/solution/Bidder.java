/** Knows its own limit and the room, and no other bidder. */
public class Bidder {

    private final String name;
    private final int limit;
    private final AuctionRoom room;

    public Bidder(String name, int limit, AuctionRoom room) {
        this.name = name;
        this.limit = limit;
        this.room = room;
    }

    public String name() {
        return name;
    }

    public void bid(int amount) {
        room.placeBid(this, amount);
    }

    public void hear(String bidder, int amount) {
        String reaction = amount < limit ? "is still interested" : "gives up";
        System.out.println("  " + name + " hears " + bidder + "'s bid and " + reaction);
    }
}
