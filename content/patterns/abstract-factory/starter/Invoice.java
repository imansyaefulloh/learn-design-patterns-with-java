public class Invoice {

    private final String country;

    public Invoice(String country) {
        this.country = country;
    }

    /** Amounts are in the smallest unit of the currency: euro cents, or whole yen. */
    public String print(long netAmount) {
        long tax = taxOn(netAmount);
        return title() + "\n"
            + "  Net   " + money(netAmount) + "\n"
            + "  Tax   " + money(tax) + "\n"
            + "  Total " + money(netAmount + tax);
    }

    private long taxOn(long amount) {
        if (country.equals("DE")) {
            return amount * 19 / 100;
        } else if (country.equals("JP")) {
            return amount * 10 / 100;
        }
        throw new IllegalStateException("No tax rule for " + country);
    }

    private String title() {
        if (country.equals("DE")) {
            return "Rechnung";
        } else if (country.equals("JP")) {
            return "Seikyusho";
        }
        throw new IllegalStateException("No title for " + country);
    }

    private String money(long amount) {
        if (country.equals("DE")) {
            return String.format("%d,%02d EUR", amount / 100, amount % 100);
        }
        return amount + " JPY";
    }
}
