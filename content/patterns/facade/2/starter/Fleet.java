import java.util.HashMap;
import java.util.Map;

public class Fleet {

    private final Map<String, Integer> mileage = new HashMap<>(Map.of("KR-204", 15_000, "TB-877", 40_000));

    public int mileageOf(String plate) {
        return mileage.get(plate);
    }

    public void recordMileage(String plate, int newMileage) {
        mileage.put(plate, newMileage);
        System.out.println("  Fleet: " + plate + " is at " + newMileage + " km");
    }

    public void release(String plate) {
        System.out.println("  Fleet: " + plate + " is free again");
    }
}
