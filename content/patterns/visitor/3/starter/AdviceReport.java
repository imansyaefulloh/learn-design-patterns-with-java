public class AdviceReport {

    public String adviceFor(Device device) {
        if (device instanceof Fridge fridge) {
            return fridge.kwhPerYear() > 150 ? "replace it with a newer one" : "keep it";
        }
        if (device instanceof Lamp lamp) {
            return lamp.watts() > 15 ? "use an LED instead" : "keep it";
        }
        return "nothing to say";
    }
}
