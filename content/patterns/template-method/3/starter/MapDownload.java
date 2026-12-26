public class MapDownload {

    public String run() {
        for (int number = 1; number <= 3; number++) {
            try {
                System.out.println("Map, attempt " + number);
                if (number < 2) {
                    throw new IllegalStateException("connection lost");
                }
                return "map with 12 streets";
            } catch (IllegalStateException problem) {
                System.out.println("  failed: " + problem.getMessage());
            }
        }
        return null;
    }
}
