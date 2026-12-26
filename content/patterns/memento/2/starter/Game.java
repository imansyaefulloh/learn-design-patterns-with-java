public class Game {

    private final Hero hero;
    private int savedHealth;
    private String savedRoom;

    public Game(Hero hero) {
        this.hero = hero;
    }

    public void enter(String room) {
        hero.setRoom(room);
        System.out.println("Hero " + hero);
    }

    public void findKey(String key) {
        hero.getKeys().add(key);
        System.out.println("Hero " + hero);
    }

    public void saveCheckpoint() {
        savedHealth = hero.getHealth();
        savedRoom = hero.getRoom();
        System.out.println("(Checkpoint)");
    }

    public void fall() {
        hero.setHealth(0);
        System.out.println("The hero falls! Back to the checkpoint.");
        hero.setHealth(savedHealth);
        hero.setRoom(savedRoom);
        System.out.println("Hero " + hero);
    }
}
