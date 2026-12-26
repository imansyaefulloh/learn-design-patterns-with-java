public class TakeBoxes implements Command {

    private final Shelf shelf;
    private final int count;

    public TakeBoxes(Shelf shelf, int count) {
        this.shelf = shelf;
        this.count = count;
    }

    @Override
    public void execute() {
        shelf.take(count);
    }

    @Override
    public void undo() {
        shelf.putBack(count);
    }
}
