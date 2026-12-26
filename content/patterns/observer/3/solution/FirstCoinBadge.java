public class FirstCoinBadge implements PlayerListener {

    @Override
    public void coinFound(Player player) {
        System.out.println("  Badge: first coin for " + player.name());
        player.removeListener(this);
    }
}
