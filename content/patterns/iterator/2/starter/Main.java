public class Main {

    public static void main(String[] args) {
        BoxOffice office = new BoxOffice(new Theater());

        System.out.println("Free seats: " + office.countFree());
        System.out.println("First free seat: " + office.firstFree());
    }
}
