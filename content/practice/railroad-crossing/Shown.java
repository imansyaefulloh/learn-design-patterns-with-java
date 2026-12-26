class TrackSensor {
    private Gate gate;
    private WarningLights lights;

    void trainIsComing() {
        lights.turnOn();
        gate.close();
    }
}

class Gate {
    private Motor motor;
    private TrainSignal signal;

    void close() {
        motor.lower();
    }

    void onFullyClosed() {
        signal.showGreen();
    }

    void onBlockedByCar() {
        signal.showRed();
        motor.raise();
    }
}
