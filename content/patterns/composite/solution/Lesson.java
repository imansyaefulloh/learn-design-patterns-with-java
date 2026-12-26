public record Lesson(String title, int minutes) implements CoursePart {

    @Override
    public void print(String indent) {
        System.out.println(indent + title + " (" + minutes + " min)");
    }
}
