public class Main {

    public static void main(String[] args) {
        MoistureSensor sensor = new MoistureSensor();
        Garden garden = new Garden(sensor, new Pump(), new Phone());

        for (int moisture : new int[] {45, 45, 28, 28, 28, 52}) {
            sensor.measure(moisture);
            garden.check();
        }
        System.out.println("The sensor was asked " + sensor.questions() + " times");
    }
}
