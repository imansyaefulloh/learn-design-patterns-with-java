public class Shield extends Gear {

    public Shield(Fighter owner) {
        super(owner);
    }

    @Override
    public String description() {
        return super.description() + " + shield";
    }

    @Override
    public int attack() {
        return super.attack() - 1;
    }

    @Override
    public int defense() {
        return super.defense() + 4;
    }
}
