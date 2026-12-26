public class Dragon extends Monster {

    private final String breath;
    private final int heads;

    public Dragon(String breath, int heads) {
        this.breath = breath;
        this.heads = heads;
    }

    private Dragon(Dragon other) {
        super(other);
        this.breath = other.breath;
        this.heads = other.heads;
    }

    @Override
    public Dragon copy() {
        return new Dragon(this);
    }

    @Override
    public String toString() {
        return breath + " dragon with " + heads + " heads (" + getHealth() + ")";
    }
}
