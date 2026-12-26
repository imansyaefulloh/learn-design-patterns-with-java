public class CsvFormat implements Format {

    @Override
    public void title(String text) {
        System.out.println(text + ";Value");
    }

    @Override
    public void row(String label, int value) {
        System.out.println(label + ";" + value);
    }
}
