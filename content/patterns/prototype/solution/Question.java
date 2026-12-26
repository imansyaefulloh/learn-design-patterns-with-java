public abstract class Question {

    private String text;

    protected Question(String text) {
        this.text = text;
    }

    /** Every kind of question knows how to copy itself. */
    public abstract Question copy();

    public String getText() {
        return text;
    }

    public void setText(String text) {
        this.text = text;
    }

    public abstract String describe();
}
