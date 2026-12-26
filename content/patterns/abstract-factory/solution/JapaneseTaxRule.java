public class JapaneseTaxRule implements TaxRule {

    @Override
    public long taxOn(long amount) {
        return amount * 10 / 100;
    }
}
