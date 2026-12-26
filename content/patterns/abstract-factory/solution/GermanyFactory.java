public class GermanyFactory implements CountryFactory {

    @Override
    public TaxRule createTaxRule() {
        return new GermanTaxRule();
    }

    @Override
    public InvoiceFormat createFormat() {
        return new GermanFormat();
    }
}
