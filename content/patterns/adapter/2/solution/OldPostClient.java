import java.util.Locale;

/** Comes with the old courier's library. Imagine you can't change this file. */
public class OldPostClient {

    /** Returns text such as "OK|12.50|4": a status, a price in dollars, and the days it takes. */
    public String requestRate(double kilograms, String zone) {
        boolean far = zone.equals("FAR");
        double price = 8.00 + 1.50 * kilograms + (far ? 4 : 0);
        return String.format(Locale.ROOT, "OK|%.2f|%d", price, far ? 6 : 4);
    }
}
