import java.util.ArrayList;
import java.util.List;

/** Fills a wave with copies. Doesn't know which kinds of monsters exist. */
public class Wave {

    public List<Monster> fill(Monster original, int count) {
        List<Monster> monsters = new ArrayList<>();
        for (int i = 0; i < count; i++) {
            monsters.add(original.copy());
        }
        return monsters;
    }
}
