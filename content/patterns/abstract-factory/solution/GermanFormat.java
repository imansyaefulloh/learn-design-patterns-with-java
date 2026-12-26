public class GermanFormat implements InvoiceFormat {

    @Override
    public String title() {
        return "Rechnung";
    }

    @Override
    public String money(long amount) {
        return String.format("%d,%02d EUR", amount / 100, amount % 100);
    }
}
