public class Main {

    public static void main(String[] args) {
        AuctionRoom room = new AuctionRoom();
        Bidder ana = room.join("Ana", 300);
        Bidder ben = room.join("Ben", 200);
        Bidder caro = room.join("Caro", 500);

        ana.bid(100);
        caro.bid(250);
        ben.bid(150);
    }
}
