public class Main {

    public static void main(String[] args) {
        ChangeMaker machine = MachineSetup.create();

        machine.give(470);
        machine.give(260);
        machine.give(90);
    }
}
