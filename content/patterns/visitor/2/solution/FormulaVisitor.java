/** One operation on formulas. R is the type of its answer. */
public interface FormulaVisitor<R> {

    R visitNum(Num num);

    R visitSum(Sum sum);

    R visitProduct(Product product);
}
