import java.util.ArrayList;
import java.util.List;

public class ReadingLoader {

    private final Stations stations = new Stations();

    public List<Reading> load(List<String> lines) {
        List<Reading> readings = new ArrayList<>();
        for (String line : lines) {
            String[] parts = line.split(",");
            Station station = stations.get(parts[0], parts[1], Integer.parseInt(parts[2]));
            readings.add(new Reading(station, Integer.parseInt(parts[3])));
        }
        return readings;
    }
}
