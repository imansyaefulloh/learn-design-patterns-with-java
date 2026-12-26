public class Main {

    public static void main(String[] args) {
        System.out.println(new Invoice("DE").print(25_000));
        System.out.println(new Invoice("JP").print(25_000));
    }
}
