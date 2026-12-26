/** Decides what a report says. Leaves the looks to its format. */
public abstract class Report {

    protected final Format format;

    protected Report(Format format) {
        this.format = format;
    }

    public abstract void print();
}
