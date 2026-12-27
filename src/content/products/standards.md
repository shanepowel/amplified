---
name: "Standards"
order: 2
shelf: "build"
line: "Check every code change against your own rules."
tag: "Code rules"
available: true
headline: "Check every change against your own rules"
intro: "Turn the standards your engineers have agreed into checks that run every time the code changes. The same rules apply whoever wrote the code."
does:
  - title: "Rules with a source"
    text: "Each rule is curated and verified, and says where it came from."
  - title: "The same everywhere"
    text: "One set of rules travels with you across repositories and teams."
  - title: "Drift, caught early"
    text: "See where a codebase is moving away from its own architecture while it is still cheap to correct."
  - title: "Room for your own"
    text: "Add the rules only your organisation has."
fits:
  - "Architecture and platform teams"
  - "Engineering groups bringing several codebases under one roof"
  - "Anyone inheriting a system from a supplier"
needs: "The standards you have now, in whatever shape, and a repository to check."
instead:
  when: "you have to show who approved a change, not only whether it met the rules"
  product: "control"
ask: "Does this change break any of our rules?"
related:
  - "control"
  - "style"
  - "workbench"
platformName: "EmberGuidance / EmberDNA"
---
