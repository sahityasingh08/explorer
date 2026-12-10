# How a Checkstyle run works

*(Starter note: rewrite it in your own words.)*

- `Main` → `ConfigurationLoader` reads config.xml → `PackageObjectFactory` creates each module by name.
- `Checker` loops over files; `TreeWalker` parses each `.java` file into a `DetailAST`.
- Every Check says which token types it wants (`getDefaultTokens`), then gets `visitToken` / `leaveToken` calls.
- `log(...)` reports a violation → filters may suppress it → loggers print it.
- A new check must be registered in `PackageObjectFactory` (I did this for FinalPatternVariable and InappropriateJavadocBlockTagsOnField).

## Questions I still have
- How does `JavaAstVisitor` decide where SEMI goes? (see #3151, #950)
