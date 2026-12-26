public class Main {

    public static void main(String[] args) {
        print(new Hero("Runa"));
        print(new HeroWithSword("Runa"));
        print(new HeroWithSwordAndShield("Runa"));
    }

    private static void print(Hero hero) {
        System.out.println(hero.description() + ": attack " + hero.attack() + ", defense " + hero.defense());
    }
}
