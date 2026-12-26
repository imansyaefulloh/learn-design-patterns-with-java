import java.util.Collections;
import java.util.IdentityHashMap;
import java.util.List;
import java.util.Set;
import java.util.stream.IntStream;

public class Main {

    private static final String[] STATIONS = {"Tromso,Norway,10", "Quito,Ecuador,2850", "Perth,Australia,31"};

    public static void main(String[] args) {
        List<String> lines = IntStream.range(0, 30_000)
                .mapToObj(i -> STATIONS[i % 3] + "," + (i % 25))
                .toList();

        List<Reading> readings = new ReadingLoader().load(lines);

        // Counts objects by identity: two equal stations count as two if they are separate objects.
        Set<Station> stations = Collections.newSetFromMap(new IdentityHashMap<>());
        for (Reading reading : readings) {
            stations.add(reading.station());
        }

        System.out.println("First: " + readings.getFirst());
        System.out.println(readings.size() + " readings, " + stations.size() + " station objects");
    }
}
