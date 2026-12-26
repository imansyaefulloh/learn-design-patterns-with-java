public class JapanFactory implements CountryFactory {

    @Override
    public TaxRule createTaxRule() {
        return new JapaneseTaxRule();
    }

    @Override
    public InvoiceFormat createFormat() {
        return new JapaneseFormat();
    }
}
