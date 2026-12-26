public class DesertWorld implements World {

    @Override
    public String weather() {
        return "The sun burns above the dunes.";
    }

    @Override
    public Enemy enemy() {
        return new Enemy("giant scorpion", 5);
    }

    @Override
    public String treasure() {
        return "water bottle";
    }
}
