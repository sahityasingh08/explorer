# Everything a new check touches

When I added FinalPatternVariableCheck (#21466) the PR ended up touching 34 files. I was surprised by how many, so here's the list grouped by what each part is for.

**The check itself**
- `checks/coding/FinalPatternVariableCheck.java`, the actual class
- `PackageObjectFactory.java`, so the name in a config file maps to the class
- `messages.properties`, plus one file per language (de, es, fi, fr, ja, pt, ru, tr, zh)

**Tests**
- `FinalPatternVariableCheckTest.java`
- Input files under `src/test/resources/.../finalpatternvariable/`
- An XPath regression test in `src/it/.../suppressionxpathfilter/`, with its own three input files

**Docs and metadata**
- `src/site/xdoc/checks/coding/finalpatternvariable.xml` and its `.xml.template`
- The check lists in `checks.xml`, `coding/index.xml` and `site.xml`
- An example in `src/xdocs-examples/`
- `meta/checks/coding/FinalPatternVariableCheck.xml`, which IDEs read

**Config**
- `config/checkstyle-checks.xml` and a couple of suppression files
- The spell-checker word list, because the new name wasn't in it

## My notes

<div class="write-here"></div>
