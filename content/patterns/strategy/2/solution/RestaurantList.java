import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;

public class RestaurantList {

    private final List<Restaurant> restaurants;

    public RestaurantList(List<Restaurant> restaurants) {
        this.restaurants = restaurants;
    }

    /** Prints the restaurants in the given order. */
    public void print(String title, Comparator<Restaurant> order) {
        List<Restaurant> sorted = new ArrayList<>(restaurants);
        sorted.sort(order);
        System.out.println(title + ":");
        for (Restaurant restaurant : sorted) {
            System.out.println("  " + restaurant.name());
        }
    }
}
