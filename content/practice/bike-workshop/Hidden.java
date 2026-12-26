// Only needed to compile Shown.java. Learners don't see it.
interface Wheels { }
interface Brakes { }
class RoadWheels implements Wheels { }
class TrailWheels implements Wheels { }
class RoadBrakes implements Brakes { }
class TrailBrakes implements Brakes { }
class Bike {
    Wheels wheels;
    Brakes brakes;
    Bike(Wheels wheels, Brakes brakes) { this.wheels = wheels; this.brakes = brakes; }
}
