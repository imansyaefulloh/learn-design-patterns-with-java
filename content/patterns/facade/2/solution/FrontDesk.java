public class FrontDesk {

    private final CarReturn carReturn = new CarReturn();

    public void returnCar(String customer, String plate, int mileage) {
        System.out.println("Welcome back, " + customer + "!");
        int cents = carReturn.complete(plate, mileage);
        System.out.printf("Your total is $%d.%02d%n", cents / 100, cents % 100);
    }
}
