public class Invitation {

    private String title;
    private int startHour;
    private int endHour;
    private String place;
    private String link;
    private int guestLimit;

    public void setTitle(String title) {
        this.title = title;
    }

    public void setStartHour(int startHour) {
        this.startHour = startHour;
    }

    public void setEndHour(int endHour) {
        this.endHour = endHour;
    }

    public void setPlace(String place) {
        this.place = place;
    }

    public void setLink(String link) {
        this.link = link;
    }

    public void setGuestLimit(int guestLimit) {
        this.guestLimit = guestLimit;
    }

    public String text() {
        String where = link != null ? "online at " + link : place;
        String limit = guestLimit > 0 ? ", up to " + guestLimit + " guests" : "";
        return title + ", " + startHour + ":00 to " + endHour + ":00, " + where + limit;
    }
}
