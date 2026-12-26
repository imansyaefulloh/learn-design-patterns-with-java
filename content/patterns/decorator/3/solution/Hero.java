public class Hero implements Fighter {

    private final String name;

    public Hero(String name) {
        this.name = name;
    }

    @Override
    public String description() {
        return name;
    }

    @Override
    public int attack() {
        return 3;
    }

    @Override
    public int defense() {
        return 2;
    }
}
