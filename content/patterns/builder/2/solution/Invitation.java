/** An event that is always complete and makes sense. */
public class Invitation {

    private final String title;
    private final int startHour;
    private final int endHour;
    private final String place;
    private final String link;
    private final int guestLimit;

    private Invitation(Builder builder) {
        this.title = builder.title;
        this.startHour = builder.startHour;
        this.endHour = builder.endHour;
        this.place = builder.place;
        this.link = builder.link;
        this.guestLimit = builder.guestLimit;
    }

    public String text() {
        String where = link != null ? "online at " + link : place;
        String limit = guestLimit > 0 ? ", up to " + guestLimit + " guests" : "";
        return title + ", " + startHour + ":00 to " + endHour + ":00, " + where + limit;
    }

    public static class Builder {

        private final String title;
        private int startHour;
        private int endHour;
        private String place;
        private String link;
        private int guestLimit;

        public Builder(String title) {
            this.title = title;
        }

        public Builder from(int hour) {
            this.startHour = hour;
            return this;
        }

        public Builder to(int hour) {
            this.endHour = hour;
            return this;
        }

        public Builder at(String place) {
            this.place = place;
            return this;
        }

        public Builder online(String link) {
            this.link = link;
            return this;
        }

        public Builder upTo(int guests) {
            this.guestLimit = guests;
            return this;
        }

        /** The only way to get an invitation, so the only place that has to check it. */
        public Invitation build() {
            if (endHour <= startHour) {
                throw new IllegalStateException(title + " must end after it starts");
            }
            if (place == null && link == null) {
                throw new IllegalStateException(title + " needs a place or a link");
            }
            return new Invitation(this);
        }
    }
}
