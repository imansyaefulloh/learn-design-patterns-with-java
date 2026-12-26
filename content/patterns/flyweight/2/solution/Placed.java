/** One piece on one square. Everything else is shared. */
public record Placed(PieceType type, String square) {

    public String describe() {
        return type.title() + " on " + square + ", value " + type.value()
                + ", drawn with " + type.drawing().file();
    }
}
