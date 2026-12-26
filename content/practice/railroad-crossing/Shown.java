class TrackSensor {
    private Gate gate;
    private WarningLights lights;

    void trainIsComing() {
        lights.turnOn();
        gate.close();
    }
}

class Gate {
    private WarningLights lights;
    private TrainSignal signal;

    void close() {
        System.out.println("Gate closed");
        signal.showGreen();
    }

    void open() {
        signal.showRed();
        System.out.println("Gate open");
        lights.turnOff();
    }
}
