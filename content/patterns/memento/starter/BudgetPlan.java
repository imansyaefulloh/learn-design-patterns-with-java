import java.util.Map;
import java.util.TreeMap;

public class BudgetPlan {

    private Map<String, Integer> amounts = new TreeMap<>();
    private String note = "";

    public Map<String, Integer> getAmounts() {
        return amounts;
    }

    public void setAmounts(Map<String, Integer> amounts) {
        this.amounts = amounts;
    }

    public String getNote() {
        return note;
    }

    public void setNote(String note) {
        this.note = note;
    }

    public void print() {
        System.out.println(amounts + " " + note);
    }
}
