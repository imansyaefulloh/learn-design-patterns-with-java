public class MemberReport extends Report {

    public MemberReport(Format format) {
        super(format);
    }

    @Override
    public void print() {
        format.title("Members");
        format.row("Adults", 120);
        format.row("Children", 45);
    }
}
