# ScrollEffects (Android Java / Sketchware)

Self-contained Android Java (`MainActivity.java`) replicating the exact design, layout, and scroll effects of `ScrollEffects`:

1. Create a new project in Sketchware (or Sketchware Pro) and enable **AppCompat / AndroidX** in the Library Manager.
2. Replace `MainActivity.java` with `sketchware-java/MainActivity.java` (update the `package` line at the top to match your Sketchware project's package name).
3. Leave `main.xml` with its default empty `LinearLayout` (the UI, gradients, vector symbols, `RecyclerView` effects, and `PageDots` are constructed directly in Java with no external drawable assets required).
