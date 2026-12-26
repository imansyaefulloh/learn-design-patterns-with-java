public class JapaneseFormat implements InvoiceFormat {

    @Override
    public String title() {
        return "Seikyusho";
    }

    @Override
    public String money(long amount) {
        return amount + " JPY";
    }
}
