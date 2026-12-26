public class MapDownload extends Download<String> {

    @Override
    protected String attempt(int number) {
        System.out.println("Map, attempt " + number);
        if (number < 2) {
            throw new IllegalStateException("connection lost");
        }
        return "map with 12 streets";
    }
}
