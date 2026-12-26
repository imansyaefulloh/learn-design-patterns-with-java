public class FlightSearch {

    private final String from;
    private final String to;
    private final int adults;
    private final int children;
    private final boolean directOnly;
    private final boolean checkedBag;
    private final Integer maxPrice;

    private FlightSearch(Builder builder) {
        this.from = builder.from;
        this.to = builder.to;
        this.adults = builder.adults;
        this.children = builder.children;
        this.directOnly = builder.directOnly;
        this.checkedBag = builder.checkedBag;
        this.maxPrice = builder.maxPrice;
    }

    /** The two required values come first. Everything else has a default. */
    public static Builder between(String from, String to) {
        return new Builder(from, to);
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

    public static class Builder {

        private final String from;
        private final String to;
        private int adults = 1;
        private int children = 0;
        private boolean directOnly = false;
        private boolean checkedBag = false;
        private Integer maxPrice = null;

        private Builder(String from, String to) {
            this.from = from;
            this.to = to;
        }

        public Builder adults(int count) {
            this.adults = count;
            return this;
        }

        public Builder children(int count) {
            this.children = count;
            return this;
        }

        public Builder directOnly() {
            this.directOnly = true;
            return this;
        }

        public Builder withCheckedBag() {
            this.checkedBag = true;
            return this;
        }

        public Builder maxPrice(int dollars) {
            this.maxPrice = dollars;
            return this;
        }

        /** The one place to check that the values make sense together. */
        public FlightSearch build() {
            if (adults < 1) {
                throw new IllegalStateException("A search needs at least one adult");
            }
            return new FlightSearch(this);
        }
    }
}
