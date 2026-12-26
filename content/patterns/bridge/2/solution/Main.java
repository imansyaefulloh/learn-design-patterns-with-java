public class Main {

    public static void main(String[] args) {
        new MemberReport(new TextFormat()).print();
        new MemberReport(new CsvFormat()).print();
        new MoneyReport(new TextFormat()).print();
        new MoneyReport(new CsvFormat()).print();
    }
}
