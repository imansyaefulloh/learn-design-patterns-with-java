import java.util.List;

public class Main {

    public static void main(String[] args) {
        Slime slime = new Slime("green");
        Dragon youngDragon = new Dragon("fire", 3);
        youngDragon.setHealth(80);

        Wave wave = new Wave();
        List<Monster> first = wave.fill(slime, 2);
        List<Monster> second = wave.fill(youngDragon, 2);

        System.out.println("Original: " + youngDragon);
        System.out.println("Wave 1: " + first);
        System.out.println("Wave 2: " + second);
    }
}
