import java.util.ArrayList;
import java.util.List;

public class Team implements Member {

    private final String name;
    private final List<Member> members = new ArrayList<>();

    public Team(String name) {
        this.name = name;
    }

    public void add(Member member) {
        members.add(member);
    }

    public String name() {
        return name;
    }

    @Override
    public int headcount() {
        int total = 0;
        for (Member member : members) {
            total += member.headcount();
        }
        return total;
    }

    @Override
    public int hours() {
        int total = 0;
        for (Member member : members) {
            total += member.hours();
        }
        return total;
    }
}
