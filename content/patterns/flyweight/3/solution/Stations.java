import java.util.HashMap;
import java.util.Map;

/** Makes sure that equal stations share one object. */
public class Stations {

    private final Map<Station, Station> known = new HashMap<>();

    public Station get(String name, String country, int altitude) {
        Station station = new Station(name, country, altitude);
        return known.computeIfAbsent(station, first -> first);
    }
}
