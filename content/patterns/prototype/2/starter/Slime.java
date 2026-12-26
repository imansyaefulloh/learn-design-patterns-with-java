public class Slime extends Monster {

    private final String color;

    public Slime(String color) {
        this.color = color;
    }

    public String getColor() {
        return color;
    }

    @Override
    public String toString() {
        return color + " slime (" + getHealth() + ")";
    }
}
