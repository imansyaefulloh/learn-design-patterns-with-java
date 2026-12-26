import java.util.List;

public record Recipe(String title, int servings, List<String> ingredients, List<String> steps) {

    public void print() {
        System.out.println(title + " for " + servings + ": " + String.join(", ", ingredients));
        for (String step : steps) {
            System.out.println("  - " + step);
        }
    }
}
