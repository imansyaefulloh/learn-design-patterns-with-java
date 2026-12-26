import java.util.List;

public class Main {

    public static void main(String[] args) {
        Home home = new Home();
        Action evening = new Scene(List.of(
                new DimLamp(home, 20),
                new CloseBlinds(home),
                new PlayMusic(home)));

        System.out.println("Evening on");
        evening.run();
        System.out.println("Evening off");
        evening.undo();
    }
}
