public class HundredPointsBadge implements PlayerListener {

    @Override
    public void scoreChanged(Player player) {
        if (player.score() >= 100) {
            System.out.println("  Badge: 100 points for " + player.name());
            player.removeListener(this);
        }
    }
}
