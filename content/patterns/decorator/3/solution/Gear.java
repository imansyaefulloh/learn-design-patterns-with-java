/** Wraps a fighter and changes nothing. Each kind of gear overrides what it improves. */
public abstract class Gear implements Fighter {

    private final Fighter owner;

    protected Gear(Fighter owner) {
        this.owner = owner;
    }

    @Override
    public String description() {
        return owner.description();
    }

    @Override
    public int attack() {
        return owner.attack();
    }

    @Override
    public int defense() {
        return owner.defense();
    }
}
