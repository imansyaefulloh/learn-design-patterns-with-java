public class Main {

    public static void main(String[] args) {
        Studio studio = new Studio();

        studio.release("Bread for beginners", 32);
        studio.release("An hour of silence", 60);
        studio.release("Too short", 0);
        studio.release("Bread for beginners", 32);
    }
}
