import java.util.ArrayList;
import java.util.List;

public class ApartmentSearch {

    private final int maxRent;
    private final boolean needsBalconyOrGarden;

    public ApartmentSearch(int maxRent, boolean needsBalconyOrGarden) {
        this.maxRent = maxRent;
        this.needsBalconyOrGarden = needsBalconyOrGarden;
    }

    public List<String> find(List<Apartment> apartments) {
        List<String> streets = new ArrayList<>();
        for (Apartment apartment : apartments) {
            if (apartment.rent() <= maxRent
                    && (!needsBalconyOrGarden || apartment.balcony() || apartment.garden())) {
                streets.add(apartment.street());
            }
        }
        return streets;
    }
}
