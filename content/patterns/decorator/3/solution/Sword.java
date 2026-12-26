public class Sword extends Gear {

    public Sword(Fighter owner) {
        super(owner);
    }

    @Override
    public String description() {
        return super.description() + " + sword";
    }

    @Override
    public int attack() {
        return super.attack() + 5;
    }
}
