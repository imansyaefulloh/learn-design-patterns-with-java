public record CookDish(Cook cook, String dish, int table) implements KitchenOrder {

    @Override
    public void prepare() {
        cook.cookDish(dish, table);
    }
}
