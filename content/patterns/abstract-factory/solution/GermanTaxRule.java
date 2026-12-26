public class GermanTaxRule implements TaxRule {

    @Override
    public long taxOn(long amount) {
        return amount * 19 / 100;
    }
}
