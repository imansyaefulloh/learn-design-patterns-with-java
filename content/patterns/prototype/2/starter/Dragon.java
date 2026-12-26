public class Dragon extends Monster {

    private final String breath;
    private final int heads;

    public Dragon(String breath, int heads) {
        this.breath = breath;
        this.heads = heads;
    }

    public String getBreath() {
        return breath;
    }

    public int getHeads() {
        return heads;
    }

    @Override
    public String toString() {
        return breath + " dragon with " + heads + " heads (" + getHealth() + ")";
    }
}
