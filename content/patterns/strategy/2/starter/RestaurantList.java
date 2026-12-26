import java.util.ArrayList;
import java.util.List;

public class RestaurantList {

    private final List<Restaurant> restaurants;

    public RestaurantList(List<Restaurant> restaurants) {
        this.restaurants = restaurants;
    }

    public void printByRating() {
        List<Restaurant> sorted = new ArrayList<>(restaurants);
        sorted.sort((a, b) -> b.stars() - a.stars());
        System.out.println("Best rating:");
        for (Restaurant restaurant : sorted) {
            System.out.println("  " + restaurant.name());
        }
    }

    public void printByDistance() {
        List<Restaurant> sorted = new ArrayList<>(restaurants);
        sorted.sort((a, b) -> a.meters() - b.meters());
        System.out.println("Closest:");
        for (Restaurant restaurant : sorted) {
            System.out.println("  " + restaurant.name());
        }
    }

    public void printByPrice() {
        List<Restaurant> sorted = new ArrayList<>(restaurants);
        sorted.sort((a, b) -> a.dollars() - b.dollars());
        System.out.println("Cheapest:");
        for (Restaurant restaurant : sorted) {
            System.out.println("  " + restaurant.name());
        }
    }
}
