# How check tests work

Every check has a test class, and each test runs the check on a small Java file called an input.

The top of each input has a comment holding the config to use:

```java
/*xml
<module name="Checker">
  <module name="TreeWalker">
    <module name="FinalPatternVariable"/>
  </module>
</module>
*/
```

Then any line that should fail gets a comment saying so, with the exact message:

```java
if (o instanceof String s1) { // violation "Pattern variable 's1' should be declared final."
```

The test calls `verifyWithInlineConfigParser(getPath("InputFinalPatternVariableCheck.java"), expected)`. It reads the config from the top of the file and compares the violations it finds against the comments. So most of the time, writing a test really means writing a good input file.

Things I got wrong at first:
- The comment format matters. #19803 was about making all of them consistent.
- Violation comments can't sit inside Javadoc, because the javadoc tool then trips over them (#19764).

## My notes

<div class="write-here"></div>
