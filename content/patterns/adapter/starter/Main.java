import java.util.List;

public class Main {

    public static void main(String[] args) {
        Greenhouse greenhouse = new Greenhouse(
                List.of(new DigitalThermometer("door", 24.5)),
                new WallThermometer(716));

        greenhouse.check();
    }
}
