import java.util.Comparator;
import java.util.List;

public class Main {

    public static void main(String[] args) {
        RestaurantList list = new RestaurantList(List.of(
                new Restaurant("Basil", 4, 900, 18),
                new Restaurant("Taro", 5, 1400, 25),
                new Restaurant("Corner Grill", 3, 200, 12),
                new Restaurant("Lotus", 5, 600, 30)));

        Comparator<Restaurant> bestRating = Comparator.comparingInt(Restaurant::stars).reversed();

        list.print("Best rating", bestRating);
        list.print("Closest", Comparator.comparingInt(Restaurant::meters));
        list.print("Cheapest", Comparator.comparingInt(Restaurant::dollars));
        list.print("Best rating, then closest", bestRating.thenComparingInt(Restaurant::meters));
    }
}
