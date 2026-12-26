import java.util.List;

public class Main {

    public static void main(String[] args) {
        RestaurantList list = new RestaurantList(List.of(
                new Restaurant("Basil", 4, 900, 18),
                new Restaurant("Taro", 5, 1400, 25),
                new Restaurant("Corner Grill", 3, 200, 12),
                new Restaurant("Lotus", 5, 600, 30)));

        list.printByRating();
        list.printByDistance();
        list.printByPrice();
    }
}
