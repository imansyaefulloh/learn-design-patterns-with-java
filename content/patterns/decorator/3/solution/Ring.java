public class Ring extends Gear {

    public Ring(Fighter owner) {
        super(owner);
    }

    @Override
    public String description() {
        return super.description() + " + ring";
    }

    @Override
    public int attack() {
        return super.attack() * 2;
    }
}
