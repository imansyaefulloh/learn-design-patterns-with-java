public class TourGuide {

    public void run(String tour) {
        if (tour.equals("food")) {
            System.out.println("Welcome to the food tour!");
        } else {
            System.out.println("Welcome to the old town tour!");
        }

        if (tour.equals("food")) {
            System.out.println("  Taste the cheese at the market");
            System.out.println("  Try the soup at the harbor");
        } else {
            System.out.println("  Climb the city wall");
            System.out.println("  Visit the clock tower");
            System.out.println("  Cross the stone bridge");
        }

        if (!tour.equals("food")) {
            System.out.println("  Take a break");
        }
        System.out.println("Goodbye, and come back soon!");
    }
}
