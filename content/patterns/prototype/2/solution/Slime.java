public class Slime extends Monster {

    private final String color;

    public Slime(String color) {
        this.color = color;
    }

    private Slime(Slime other) {
        super(other);
        this.color = other.color;
    }

    @Override
    public Slime copy() {
        return new Slime(this);
    }

    @Override
    public String toString() {
        return color + " slime (" + getHealth() + ")";
    }
}
