public class Shelf {

    private int boxes = 5;

    public void take(int count) {
        boxes -= count;
        System.out.println("Shelf has boxes: " + boxes);
    }

    public void putBack(int count) {
        boxes += count;
        System.out.println("Shelf has boxes: " + boxes);
    }
}
