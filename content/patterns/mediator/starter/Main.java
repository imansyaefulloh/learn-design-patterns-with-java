public class Main {

    public static void main(String[] args) {
        Bidder ana = new Bidder("Ana", 300);
        Bidder ben = new Bidder("Ben", 200);
        Bidder caro = new Bidder("Caro", 500);

        // Everybody has to know everybody.
        ana.meet(ben);
        ana.meet(caro);
        ben.meet(ana);
        ben.meet(caro);
        caro.meet(ana);
        // Oops: Caro never met Ben.

        ana.bid(100);
        caro.bid(250);
        ben.bid(150);
    }
}
