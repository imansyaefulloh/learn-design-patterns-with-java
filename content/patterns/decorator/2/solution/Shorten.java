public class Shorten implements Formatter {

    private final Formatter inner;
    private final int length;

    public Shorten(Formatter inner, int length) {
        this.inner = inner;
        this.length = length;
    }

    @Override
    public String format(String sender, String text) {
        String result = inner.format(sender, text);
        return result.length() > length ? result.substring(0, length) + "..." : result;
    }
}
