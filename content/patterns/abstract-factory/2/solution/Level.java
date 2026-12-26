public class Level {

    private final World world;

    public Level(World world) {
        this.world = world;
    }

    public void describe() {
        Enemy enemy = world.enemy();
        System.out.println(world.weather());
        System.out.println("  A " + enemy.name() + " with strength " + enemy.strength() + " blocks the way.");
        System.out.println("  Behind it, you find a " + world.treasure() + ".");
    }
}
