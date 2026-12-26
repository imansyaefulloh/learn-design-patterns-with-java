public class FoodTour extends CityTour {

    @Override
    protected String name() {
        return "food";
    }

    @Override
    protected void walk() {
        System.out.println("  Taste the cheese at the market");
        System.out.println("  Try the soup at the harbor");
    }
}
