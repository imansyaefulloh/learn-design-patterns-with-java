/** The life of an order, and what is possible in each part of it. */
public enum Stage {
    RECEIVED("we got your order"),
    BAKING("your pizza is in the oven"),
    DELIVERED("enjoy your meal"),
    CANCELLED("this order was cancelled");

    private final String message;

    Stage(String message) {
        this.message = message;
    }

    public String message() {
        return message;
    }

    public boolean canCancel() {
        return this == RECEIVED;
    }

    public Stage next() {
        return switch (this) {
            case RECEIVED -> BAKING;
            case BAKING -> DELIVERED;
            case DELIVERED, CANCELLED -> this;
        };
    }
}
