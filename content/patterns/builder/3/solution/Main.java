public class Main {

    public static void main(String[] args) {
        Recipe pancakes = new RecipeBuilder("Pancakes")
                .serves(4)
                .ingredient("200 g flour")
                .ingredient("300 ml milk")
                .ingredient("1 banana")
                .step("Mix everything")
                .step("Bake in a hot pan")
                .build();

        Recipe vegan = RecipeBuilder.from(pancakes)
                .title("Vegan pancakes")
                .replaceIngredient("300 ml milk", "300 ml oat milk")
                .build();

        pancakes.print();
        vegan.print();
    }
}
