import java.util.List;

public class Main {

    public static void main(String[] args) {
        Parcel vase = new Parcel(2400, 620, true);
        ShippingCalculator calculator = new ShippingCalculator();

        // A new shipping method is one new class and one new entry here.
        List<ShippingMethod> methods = List.of(new StandardShipping(), new ExpressShipping(), new StorePickup());
        for (ShippingMethod method : methods) {
            System.out.println(calculator.quote(method, vase));
        }
    }
}
