public class Hero {

    private final String name;

    public Hero(String name) {
        this.name = name;
    }

    public String description() {
        return name;
    }

    public int attack() {
        return 3;
    }

    public int defense() {
        return 2;
    }
}
