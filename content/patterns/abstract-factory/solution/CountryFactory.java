/** Creates everything an invoice needs for one country. The parts always belong together. */
public interface CountryFactory {

    TaxRule createTaxRule();

    InvoiceFormat createFormat();
}
