public abstract class Monster {

    private int health = 100;

    protected Monster() {
    }

    protected Monster(Monster other) {
        this.health = other.health;
    }

    /** Returns an independent monster of the same kind, with the same values. */
    public abstract Monster copy();

    public int getHealth() {
        return health;
    }

    public void setHealth(int health) {
        this.health = health;
    }
}
