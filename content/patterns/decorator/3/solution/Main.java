public class Main {

    public static void main(String[] args) {
        Fighter runa = new Hero("Runa");
        print(runa);

        runa = new Sword(runa);
        print(runa);

        runa = new Shield(runa);
        print(runa);

        runa = new Ring(runa);
        print(runa);
    }

    private static void print(Fighter fighter) {
        System.out.println(fighter.description()
                + ": attack " + fighter.attack() + ", defense " + fighter.defense());
    }
}
