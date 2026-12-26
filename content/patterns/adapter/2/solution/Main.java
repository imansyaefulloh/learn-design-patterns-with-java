import java.util.List;

public class Main {

    public static void main(String[] args) {
        Greenhouse greenhouse = new Greenhouse(List.of(
                new DigitalThermometer("door", 24.5),
                new WallThermometerAdapter("back wall", new WallThermometer(716))));

        greenhouse.check();
    }
}
