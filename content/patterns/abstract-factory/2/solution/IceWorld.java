public class IceWorld implements World {

    @Override
    public String weather() {
        return "Snow falls on the frozen lake.";
    }

    @Override
    public Enemy enemy() {
        return new Enemy("snow wolf", 7);
    }

    @Override
    public String treasure() {
        return "warm blanket";
    }
}
