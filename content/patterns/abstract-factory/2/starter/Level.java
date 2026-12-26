public class Level {

    private final String world;

    public Level(String world) {
        this.world = world;
    }

    public void describe() {
        Enemy enemy = enemy();
        System.out.println(weather());
        System.out.println("  A " + enemy.name() + " with strength " + enemy.strength() + " blocks the way.");
        System.out.println("  Behind it, you find a " + treasure() + ".");
    }

    private String weather() {
        return switch (world) {
            case "ice" -> "Snow falls on the frozen lake.";
            default -> "The sun burns above the dunes.";
        };
    }

    private Enemy enemy() {
        return switch (world) {
            case "ice" -> new Enemy("snow wolf", 7);
            default -> new Enemy("giant scorpion", 5);
        };
    }

    private String treasure() {
        return switch (world) {
            default -> "water bottle";
        };
    }
}
