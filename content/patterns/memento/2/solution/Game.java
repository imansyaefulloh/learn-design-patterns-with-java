public class Game {

    private final Hero hero;
    private Hero.Checkpoint checkpoint;

    public Game(Hero hero) {
        this.hero = hero;
        this.checkpoint = hero.save();
    }

    public void enter(String room) {
        hero.enter(room);
        System.out.println("Hero " + hero);
    }

    public void findKey(String key) {
        hero.take(key);
        System.out.println("Hero " + hero);
    }

    public void saveCheckpoint() {
        checkpoint = hero.save();
        System.out.println("(Checkpoint)");
    }

    public void fall() {
        hero.fall();
        System.out.println("The hero falls! Back to the checkpoint.");
        hero.restore(checkpoint);
        System.out.println("Hero " + hero);
    }
}
