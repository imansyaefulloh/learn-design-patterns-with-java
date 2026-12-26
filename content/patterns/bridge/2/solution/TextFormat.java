public class TextFormat implements Format {

    @Override
    public void title(String text) {
        System.out.println("== " + text + " ==");
    }

    @Override
    public void row(String label, int value) {
        System.out.println(label + ": " + value);
    }
}
