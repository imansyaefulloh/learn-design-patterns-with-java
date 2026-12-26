import java.util.ArrayList;
import java.util.List;

public class Main {

    public static void main(String[] args) {
        List<String> ingredients = new ArrayList<>();
        ingredients.add("200 g flour");
        ingredients.add("300 ml milk");
        ingredients.add("1 banana");
        List<String> steps = new ArrayList<>();
        steps.add("Mix everything");
        steps.add("Bake in a hot pan");
        Recipe pancakes = new Recipe("Pancakes", 4, ingredients, steps);

        // The vegan version only needs a different milk.
        List<String> veganIngredients = pancakes.ingredients();
        veganIngredients.set(1, "300 ml oat milk");
        Recipe vegan = new Recipe("Vegan pancakes", 4, veganIngredients, pancakes.steps());

        pancakes.print();
        vegan.print();
    }
}
