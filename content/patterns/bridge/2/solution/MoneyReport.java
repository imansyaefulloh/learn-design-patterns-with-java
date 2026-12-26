public class MoneyReport extends Report {

    public MoneyReport(Format format) {
        super(format);
    }

    @Override
    public void print() {
        format.title("Money");
        format.row("Fees", 8400);
        format.row("Rent", 3100);
    }
}
