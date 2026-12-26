/** What all pieces of a kind have in common. Java creates each value only once. */
public enum PieceType {
    WHITE_ROOK("white rook", 5),
    BLACK_PAWN("black pawn", 1);

    private final String title;
    private final int value;
    private final Drawing drawing;

    PieceType(String title, int value) {
        this.title = title;
        this.value = value;
        this.drawing = new Drawing(title.replace(' ', '-') + ".svg");
    }

    public String title() {
        return title;
    }

    public int value() {
        return value;
    }

    public Drawing drawing() {
        return drawing;
    }
}
