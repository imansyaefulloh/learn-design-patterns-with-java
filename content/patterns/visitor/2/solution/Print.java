public class Print implements FormulaVisitor<String> {

    @Override
    public String visitNum(Num num) {
        return String.valueOf(num.value());
    }

    @Override
    public String visitSum(Sum sum) {
        return "(" + sum.left().accept(this) + " + " + sum.right().accept(this) + ")";
    }

    @Override
    public String visitProduct(Product product) {
        return product.left().accept(this) + " * " + product.right().accept(this);
    }
}
