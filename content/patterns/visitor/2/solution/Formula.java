public interface Formula {

    <R> R accept(FormulaVisitor<R> visitor);
}
