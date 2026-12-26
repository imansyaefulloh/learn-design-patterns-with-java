public class Main {

    public static void main(String[] args) {
        Player player = new Player("Yuki");
        player.addListener(new FirstCoinBadge());
        player.addListener(new HundredPointsBadge());

        player.findCoin(40);
        player.findCoin(40);
        player.findCoin(40);
        player.findCoin(40);
    }
}
