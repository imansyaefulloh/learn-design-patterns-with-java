class Workshop {

    Bike build(String kind) {
        Wheels wheels = kind.equals("road")
                ? new RoadWheels() : new TrailWheels();
        Brakes brakes = kind.equals("road")
                ? new RoadBrakes() : new TrailBrakes();
        return new Bike(wheels, brakes);
    }

    void replaceBrakes(Bike bike, String kind) {
        bike.brakes = kind.equals("road")
                ? new RoadBrakes() : new TrailBrakes();
    }
}
