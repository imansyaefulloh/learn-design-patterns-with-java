/** Knows how an invoice is laid out, and nothing about any country. */
public class Invoice {

    private final TaxRule taxRule;
    private final InvoiceFormat format;

    public Invoice(CountryFactory country) {
        this.taxRule = country.createTaxRule();
        this.format = country.createFormat();
    }

    /** Amounts are in the smallest unit of the currency: euro cents, or whole yen. */
    public String print(long netAmount) {
        long tax = taxRule.taxOn(netAmount);
        return format.title() + "\n"
            + "  Net   " + format.money(netAmount) + "\n"
            + "  Tax   " + format.money(tax) + "\n"
            + "  Total " + format.money(netAmount + tax);
    }
}
