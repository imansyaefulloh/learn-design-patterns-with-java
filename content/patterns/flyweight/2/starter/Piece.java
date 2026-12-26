public class Piece {

    private final String name;
    private final int value;
    private final Drawing drawing;
    private final String square;

    public Piece(String name, int value, String square) {
        this.name = name;
        this.value = value;
        this.drawing = new Drawing(name.replace(' ', '-') + ".svg");
        this.square = square;
    }

    public String describe() {
        return name + " on " + square + ", value " + value + ", drawn with " + drawing.file();
    }
}
