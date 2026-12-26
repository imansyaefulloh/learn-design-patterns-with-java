public class Calculate implements FormulaVisitor<Integer> {

    @Override
    public Integer visitNum(Num num) {
        return num.value();
    }

    @Override
    public Integer visitSum(Sum sum) {
        return sum.left().accept(this) + sum.right().accept(this);
    }

    @Override
    public Integer visitProduct(Product product) {
        return product.left().accept(this) * product.right().accept(this);
    }
}
