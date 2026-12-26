import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

/** Collects the parts of a recipe. Every built recipe is independent of the others. */
public class RecipeBuilder {

    private String title;
    private int servings = 2;
    private final List<String> ingredients = new ArrayList<>();
    private final List<String> steps = new ArrayList<>();

    public RecipeBuilder(String title) {
        this.title = title;
    }

    /** Starts with everything from a finished recipe, to create a variation. */
    public static RecipeBuilder from(Recipe recipe) {
        RecipeBuilder builder = new RecipeBuilder(recipe.title()).serves(recipe.servings());
        builder.ingredients.addAll(recipe.ingredients());
        builder.steps.addAll(recipe.steps());
        return builder;
    }

    public RecipeBuilder title(String title) {
        this.title = title;
        return this;
    }

    public RecipeBuilder serves(int servings) {
        this.servings = servings;
        return this;
    }

    public RecipeBuilder ingredient(String ingredient) {
        ingredients.add(ingredient);
        return this;
    }

    public RecipeBuilder replaceIngredient(String old, String replacement) {
        Collections.replaceAll(ingredients, old, replacement);
        return this;
    }

    public RecipeBuilder step(String step) {
        steps.add(step);
        return this;
    }

    public Recipe build() {
        return new Recipe(title, servings, List.copyOf(ingredients), List.copyOf(steps));
    }
}
