import java.util.ArrayList;
import java.util.List;

public class Main {

    public static void main(String[] args) {
        List<Placed> pieces = new ArrayList<>();
        for (int game = 0; game < 10_000; game++) {
            pieces.add(new Placed(PieceType.WHITE_ROOK, "a1"));
            pieces.add(new Placed(PieceType.WHITE_ROOK, "h1"));
            for (char column = 'a'; column <= 'f'; column++) {
                pieces.add(new Placed(PieceType.BLACK_PAWN, column + "7"));
            }
        }

        System.out.println("First: " + pieces.getFirst().describe());
        System.out.println("Last: " + pieces.getLast().describe());
        System.out.println(pieces.size() + " pieces, " + Drawing.created() + " drawings");
    }
}
