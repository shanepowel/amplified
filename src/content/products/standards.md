---
name: "Standards"
order: 2
shelf: "build"
line: "Check every code change against your own rules."
available: true
headline: "Check every change against your own rules"
intro: "Most teams have written standards and no easy way to tell whether they are being followed. Standards turns yours into rules that are checked each time code changes, whether a person or an AI wrote it."
does:
  - title: "Rules with a source"
    text: "Each rule is curated and verified, and says where it came from."
  - title: "The same everywhere"
    text: "One set of rules travels with you across repositories and teams."
  - title: "Drift, caught early"
    text: "See where a codebase is moving away from its own architecture while it is still cheap to correct."
  - title: "One look, kept consistent"
    text: "Compare the components your teams use for the same job, choose one, and keep to it."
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
  - "workbench"
  - "connect"
platformName: "EmberGuidance / EmberDNA, with Prism"
---
