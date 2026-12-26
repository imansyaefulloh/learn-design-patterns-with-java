public class CountOperations implements FormulaVisitor<Integer> {

    @Override
    public Integer visitNum(Num num) {
        return 0;
    }

    @Override
    public Integer visitSum(Sum sum) {
        return 1 + sum.left().accept(this) + sum.right().accept(this);
    }

    @Override
    public Integer visitProduct(Product product) {
        return 1 + product.left().accept(this) + product.right().accept(this);
    }
}
