public class ChangeMaker {

    private int coins200;
    private int coins50;
    private int coins10;

    public ChangeMaker(int coins200, int coins50, int coins10) {
        this.coins200 = coins200;
        this.coins50 = coins50;
        this.coins10 = coins10;
    }

    public void give(int cents) {
        System.out.println("Change for " + cents + " cents");
        int rest = cents;

        int use200 = Math.min(rest / 200, coins200);
        coins200 -= use200;
        rest -= use200 * 200;
        if (use200 > 0) System.out.println("  " + use200 + " x 200");

        int use50 = Math.min(rest / 50, coins50);
        coins50 -= use50;
        rest -= use50 * 50;
        if (use50 > 0) System.out.println("  " + use50 + " x 50");

        int use10 = Math.min(rest / 10, coins10);
        coins10 -= use10;
        rest -= use10 * 10;
        if (use10 > 0) System.out.println("  " + use10 + " x 10");

        if (rest > 0) System.out.println("  Sorry, " + rest + " cents are missing");
    }
}
