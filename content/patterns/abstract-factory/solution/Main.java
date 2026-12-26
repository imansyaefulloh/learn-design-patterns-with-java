public class Main {

    public static void main(String[] args) {
        System.out.println(new Invoice(new GermanyFactory()).print(25_000));
        System.out.println(new Invoice(new JapanFactory()).print(25_000));
    }
}
