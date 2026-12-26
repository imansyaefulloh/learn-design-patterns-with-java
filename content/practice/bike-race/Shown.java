interface Vehicle {
    void check();
    void go();
}

class Race {
    private final String kind;

    Race(String kind) {
        this.kind = kind;
    }

    void start() {
        Vehicle vehicle;
        if (kind.equals("bike")) {
            vehicle = new Bike();
        } else {
            vehicle = new Kayak();
        }
        vehicle.check();
        System.out.println("3, 2, 1 ...");
        vehicle.go();
    }
}
