import java.util.Map;
import java.util.TreeMap;

public class BudgetPlan {

    private final Map<String, Integer> amounts = new TreeMap<>();
    private String note = "";

    public void setAmount(String category, int amount) {
        amounts.put(category, amount);
    }

    public void setNote(String note) {
        this.note = note;
    }

    public Version save() {
        return new Version(Map.copyOf(amounts), note);
    }

    public void restore(Version version) {
        amounts.clear();
        amounts.putAll(version.amounts);
        note = version.note;
    }

    public void print() {
        System.out.println(amounts + " " + note);
    }

    /** A saved version. Others can keep it, but only BudgetPlan can look inside. */
    public static class Version {

        private final Map<String, Integer> amounts;
        private final String note;

        private Version(Map<String, Integer> amounts, String note) {
            this.amounts = amounts;
            this.note = note;
        }
    }
}
