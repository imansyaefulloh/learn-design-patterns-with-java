public class Pump {

    public void react(int moisture) {
        System.out.println("Pump: " + (moisture < 30 ? "on" : "off") + " at " + moisture + "%");
    }
}
