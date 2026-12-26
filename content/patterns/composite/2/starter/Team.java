import java.util.ArrayList;
import java.util.List;

public class Team {

    private final String name;
    private final List<Person> people = new ArrayList<>();
    private final List<Team> teams = new ArrayList<>();

    public Team(String name) {
        this.name = name;
    }

    public void add(Person person) {
        people.add(person);
    }

    public void add(Team team) {
        teams.add(team);
    }

    public String name() {
        return name;
    }

    public int headcount() {
        int total = people.size();
        for (Team team : teams) {
            total += team.headcount();
        }
        return total;
    }

    public int hours() {
        int total = 0;
        for (Person person : people) {
            total += person.hours();
        }
        for (Team team : teams) {
            for (Person person : team.people) {
                total += person.hours();
            }
        }
        return total;
    }
}
