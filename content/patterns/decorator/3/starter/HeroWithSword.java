public class HeroWithSword extends Hero {

    public HeroWithSword(String name) {
        super(name);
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
