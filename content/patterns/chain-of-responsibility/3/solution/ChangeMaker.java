public class ChangeMaker {

    private final CoinTube firstTube;

    public ChangeMaker(CoinTube firstTube) {
        this.firstTube = firstTube;
    }

    public void give(int cents) {
        System.out.println("Change for " + cents + " cents");
        int missing = firstTube.pay(cents);
        if (missing > 0) {
            System.out.println("  Sorry, " + missing + " cents are missing");
        }
    }
}
