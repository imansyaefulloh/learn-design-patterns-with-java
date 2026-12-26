public class Main {

    public static void main(String[] args) {
        Game game = new Game(new Hero());

        game.enter("bridge");
        game.saveCheckpoint();
        game.enter("cave");
        game.findKey("cave key");
        game.fall();
    }
}
