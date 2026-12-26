public class HideRudeWords implements Formatter {

    private final Formatter inner;

    public HideRudeWords(Formatter inner) {
        this.inner = inner;
    }

    @Override
    public String format(String sender, String text) {
        return inner.format(sender, text).replace("silly", "*****");
    }
}
