public class MessageFormatter {

    private final boolean hideRudeWords;
    private final boolean shorten;
    private final boolean withName;

    public MessageFormatter(boolean hideRudeWords, boolean shorten, boolean withName) {
        this.hideRudeWords = hideRudeWords;
        this.shorten = shorten;
        this.withName = withName;
    }

    public String format(String sender, String text) {
        String result = text;
        if (hideRudeWords) {
            result = result.replace("silly", "*****");
        }
        if (withName) {
            result = sender + ": " + result;
        }
        if (shorten && result.length() > 20) {
            result = result.substring(0, 20) + "...";
        }
        return result;
    }
}
