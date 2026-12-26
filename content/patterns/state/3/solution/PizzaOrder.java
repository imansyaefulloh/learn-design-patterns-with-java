public class PizzaOrder {

    private final String name;
    private Stage stage = Stage.RECEIVED;

    public PizzaOrder(String name) {
        this.name = name;
    }

    public void show() {
        System.out.println(name + ": " + stage.message());
    }

    public void advance() {
        stage = stage.next();
    }

    public void cancel() {
        if (!stage.canCancel()) {
            System.out.println(name + ": too late to cancel");
            return;
        }
        stage = Stage.CANCELLED;
        System.out.println(name + ": cancelled, you get your money back");
    }
}
