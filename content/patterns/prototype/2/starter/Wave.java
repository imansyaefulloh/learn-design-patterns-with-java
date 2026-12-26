import java.util.ArrayList;
import java.util.List;

public class Wave {

    public List<Monster> fill(Monster original, int count) {
        List<Monster> monsters = new ArrayList<>();
        for (int i = 0; i < count; i++) {
            monsters.add(copyOf(original));
        }
        return monsters;
    }

    private Monster copyOf(Monster original) {
        if (original instanceof Slime slime) {
            return new Slime(slime.getColor());
        }
        if (original instanceof Dragon dragon) {
            return new Dragon(dragon.getBreath(), dragon.getHeads());
        }
        throw new IllegalArgumentException("Don't know how to copy " + original);
    }
}
