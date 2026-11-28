import assert from "node:assert/strict";
import test from "node:test";
import { checkNonJsComments, languageFor } from "../src/non-js-comments.mjs";

for (const name of ["Dockerfile", "Containerfile"]) {
  for (const suffix of [
    ".md",
    ".markdown",
    ".mdx",
    ".txt",
    ".rst",
    ".adoc",
    ".json",
    ".html",
    ".dockerignore",
    ".MD",
    ".dev.md",
  ]) {
    const file = `templates/ci/${name}${suffix}`;
    test(`${file} is not checked as Docker`, () => {
      const source =
        "# Heading\n\n# Example\n\n```dockerfile\n# syntax=docker/dockerfile:1\nFROM alpine\n```\n";
      assert.equal(languageFor(file), undefined);
      assert.deepEqual(checkNonJsComments(file, source), []);
    });
  }

  for (const file of [
    name,
    ...["dev", "prod", "alpine", "ci"].map((v) => `${name}.${v}`),
    `app.${name}`,
  ]) {
    test(`${file} keeps Docker comment rules`, () => {
      assert.equal(languageFor(file), "docker");
      assert.equal(checkNonJsComments(file, "# syntax=invalid prose\nFROM alpine\n").length, 1);
    });
  }

  for (const [suffix, language, source] of [
    ["yml", "yaml", "script: |\n  # data\n  # more data\n"],
    ["yaml", "yaml", "script: |\n  # data\n  # more data\n"],
    ["sh", "shell", "#!/bin/sh\ntrue\n"],
    ["bash", "shell", "#!/bin/bash\ntrue\n"],
    ["py", "python", "'''\n# data\n# more data\n'''\n"],
    ["toml", "toml", "value = '''\n# data\n# more data\n'''\n"],
    ["css", "css", "/* detached */\n\n.x {}\n"],
    ["YML", "yaml", "script: |\n  # data\n  # more data\n"],
  ]) {
    const file = `${name}.${suffix}`;
    test(`${file} uses ${language} comment rules`, () => {
      assert.equal(languageFor(file), language);
      assert.equal(checkNonJsComments(file, source).length, language === "css" ? 1 : 0);
    });
  }
}
