public record MakeDessert(Cook cook, String dessert, int table) implements KitchenOrder {

    @Override
    public void prepare() {
        cook.makeDessert(dessert, table);
    }

    @Override
    public boolean canWait() {
        return true;
    }
}
