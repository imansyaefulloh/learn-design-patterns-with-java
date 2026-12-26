public class WithName implements Formatter {

    private final Formatter inner;

    public WithName(Formatter inner) {
        this.inner = inner;
    }

    @Override
    public String format(String sender, String text) {
        return sender + ": " + inner.format(sender, text);
    }
}
