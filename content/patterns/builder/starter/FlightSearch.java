public class FlightSearch {

    private final String from;
    private final String to;
    private final int adults;
    private final int children;
    private final boolean directOnly;
    private final boolean checkedBag;
    private final Integer maxPrice;

    public FlightSearch(String from, String to) {
        this(from, to, 1, 0, false, false, null);
    }

    public FlightSearch(String from, String to, int adults, int children) {
        this(from, to, adults, children, false, false, null);
    }

    public FlightSearch(String from, String to, int adults, int children,
                        boolean directOnly, boolean checkedBag, Integer maxPrice) {
        this.from = from;
        this.to = to;
        this.adults = adults;
        this.children = children;
        this.directOnly = directOnly;
        this.checkedBag = checkedBag;
        this.maxPrice = maxPrice;
    }

    public String describe() {
        StringBuilder text = new StringBuilder(from + " to " + to + ", adults: " + adults);
        if (children > 0) {
            text.append(", children: ").append(children);
        }
        if (directOnly) {
            text.append(", direct only");
        }
        if (checkedBag) {
            text.append(", with checked bag");
        }
        if (maxPrice != null) {
            text.append(", up to $").append(maxPrice);
        }
        return text.toString();
    }
}
