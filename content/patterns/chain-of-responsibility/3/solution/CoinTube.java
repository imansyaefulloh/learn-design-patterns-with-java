/** Pays what it can with its own coins, and passes the rest on. */
public class CoinTube {

    private final int value;
    private final CoinTube next;
    private int coins;

    public CoinTube(int value, int coins, CoinTube next) {
        this.value = value;
        this.coins = coins;
        this.next = next;
    }

    /** Returns the amount that nobody in the rest of the chain could pay. */
    public int pay(int cents) {
        int used = Math.min(cents / value, coins);
        coins -= used;
        if (used > 0) {
            System.out.println("  " + used + " x " + value);
        }

        int rest = cents - used * value;
        return next == null ? rest : next.pay(rest);
    }
}
