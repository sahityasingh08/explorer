# How a Checkstyle run works

Took me a while to get this straight, so writing it down.

- `Main` starts things, `ConfigurationLoader` reads the config XML, and `PackageObjectFactory` creates each module from its name.
- `Checker` goes through the files. For `.java` files, `TreeWalker` gets them parsed into a `DetailAST`.
- Each check says which token types it cares about (`getDefaultTokens`) and then gets `visitToken` / `leaveToken` called for those nodes.
- When a check finds something it calls `log(...)`. Filters can drop it, and whatever's left gets printed by a logger.
- New checks have to be registered in `PackageObjectFactory`. I had to do this for FinalPatternVariable and InappropriateJavadocBlockTagsOnField.

## Still not sure about
- How `JavaAstVisitor` decides where SEMI goes (see #3151 and #950)
