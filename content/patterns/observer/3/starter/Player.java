public class Player {

    private final String name;
    private int score;
    private boolean hasFirstCoinBadge;
    private boolean hasHundredPointsBadge;

    public Player(String name) {
        this.name = name;
    }

    public void findCoin(int points) {
        score += points;
        System.out.println(name + " has " + score + " points");

        if (!hasFirstCoinBadge) {
            hasFirstCoinBadge = true;
            System.out.println("  Badge: first coin for " + name);
        }
        if (!hasHundredPointsBadge && score >= 100) {
            hasHundredPointsBadge = true;
            System.out.println("  Badge: 100 points for " + name);
        }
    }
}
