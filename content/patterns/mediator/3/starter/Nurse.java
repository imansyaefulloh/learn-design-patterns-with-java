import java.util.ArrayList;
import java.util.List;
import java.util.Set;

public class Nurse {

    private final String name;
    private final Set<String> freeDays;
    private final List<Nurse> colleagues = new ArrayList<>();

    public Nurse(String name, Set<String> freeDays) {
        this.name = name;
        this.freeDays = freeDays;
    }

    public void addColleagues(Nurse... nurses) {
        colleagues.addAll(List.of(nurses));
    }

    public boolean canWork(String day) {
        return freeDays.contains(day);
    }

    public void swap(String day) {
        for (Nurse colleague : colleagues) {
            if (colleague.canWork(day)) {
                System.out.println(day + ": " + colleague.name + " works for " + name);
                return;
            }
        }
        System.out.println(day + ": nobody can work for " + name);
    }
}
