import java.util.ArrayList;
import java.util.List;

public class ApartmentSearch {

    public List<String> find(List<Apartment> apartments, Rule rule) {
        List<String> streets = new ArrayList<>();
        for (Apartment apartment : apartments) {
            if (rule.accepts(apartment)) {
                streets.add(apartment.street());
            }
        }
        return streets;
    }
}
