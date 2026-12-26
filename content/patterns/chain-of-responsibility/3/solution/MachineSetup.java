public class MachineSetup {

    /** From the largest coin to the smallest, so that customers get few coins. */
    public static ChangeMaker create() {
        CoinTube tens = new CoinTube(10, 5, null);
        CoinTube fifties = new CoinTube(50, 3, tens);
        CoinTube twoHundreds = new CoinTube(200, 2, fifties);
        return new ChangeMaker(twoHundreds);
    }
}
