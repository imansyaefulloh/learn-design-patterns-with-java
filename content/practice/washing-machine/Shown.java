class WashingMachine {
    private String phase = "idle";

    void pressStart() {
        if (phase.equals("idle")) {
            phase = "washing";
            System.out.println("Door locked, washing");
        } else if (phase.equals("washing")) {
            phase = "paused";
            System.out.println("Paused");
        } else if (phase.equals("paused")) {
            phase = "washing";
            System.out.println("Washing again");
        }
    }

    void openDoor() {
        if (phase.equals("washing")) {
            System.out.println("Please pause first");
        } else {
            phase = "idle";
            System.out.println("Door open");
        }
    }
}
