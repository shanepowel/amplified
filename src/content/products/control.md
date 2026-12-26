---
name: "Control"
order: 1
shelf: "build"
line: "Show who approved every change AI makes."
tag: "AI approvals"
available: true
headline: "Show who agreed to every change"
intro: "Most tools check the code or watch the agents. Control follows the whole transaction, from the problem somebody found to the test that proved it was fixed, in one record your customer and your auditor can both read."
does:
  - title: "Starts with a finding"
    text: "Scan a codebase and see what needs attention, tied to the place it was found."
  - title: "Agrees the work first"
    text: "Every fix has a scope, a price and a test that will prove it, all settled before anyone starts."
  - title: "Needs two signatures"
    text: "The client signs, and so does delivery. Nothing begins until both have."
  - title: "Shows its cost"
    text: "AI spend sits beside the work it paid for, by team, repository and change."
fits:
  - "Consultancies and agencies delivering software for clients"
  - "Engineering leaders whose teams already use AI to write code"
  - "Organisations that have to show an auditor what changed and why"
needs: "Read access to one code repository, and someone who can sign for the work."
instead:
  when: "you want to check code against rules, without quotes or signatures"
  product: "standards"
ask: "Which changes are waiting for a signature?"
related:
  - "standards"
  - "workbench"
  - "alerts"
platformName: "EmberMission / Missions"
---
