import java.util.List;

public class Main {

    public static void main(String[] args) {
        List<Device> devices = List.of(new Fridge(200), new Lamp(60, 5), new SolarPanel(900));
        CostReport cost = new CostReport();
        AdviceReport advice = new AdviceReport();

        for (Device device : devices) {
            System.out.println(device);
            System.out.println("  Cost per year: $" + cost.dollarsPerYear(device));
            System.out.println("  Advice: " + advice.adviceFor(device));
        }
    }
}
