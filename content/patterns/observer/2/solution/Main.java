public class Main {

    public static void main(String[] args) {
        Pump pump = new Pump();
        Phone phone = new Phone();

        MoistureSensor sensor = new MoistureSensor();
        sensor.onChange(pump::react);
        sensor.onChange(phone::show);

        for (int moisture : new int[] {45, 45, 28, 28, 28, 52}) {
            sensor.measure(moisture);
        }
    }
}
