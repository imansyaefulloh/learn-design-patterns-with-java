public class PizzaOrder {

    private final String name;
    private String stage = "received";

    public PizzaOrder(String name) {
        this.name = name;
    }

    public void show() {
        if (stage.equals("received")) {
            System.out.println(name + ": we got your order");
        } else if (stage.equals("baking")) {
            System.out.println(name + ": your pizza is in the oven");
        } else if (stage.equals("delivered")) {
            System.out.println(name + ": enjoy your meal");
        } else {
            System.out.println(name + ": this order was cancelled");
        }
    }

    public void advance() {
        if (stage.equals("received")) {
            stage = "baking";
        } else if (stage.equals("baking")) {
            stage = "delivered";
        }
    }

    public void cancel() {
        if (stage.equals("baking")) {
            System.out.println(name + ": too late to cancel");
            return;
        }
        stage = "cancelled";
        System.out.println(name + ": cancelled, you get your money back");
    }
}
