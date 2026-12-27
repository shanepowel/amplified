---
title: "The AI governance gap in infrastructure delivery"
order: 2
standfirst: "When a supplier uses AI on a live project, who checks the result? A practical look at responsibility across clients, contractors and delivery teams."
minutes: 16
sector: infrastructure
date: 2025-01-20
author: "James Hardcastle"
takeaways:
  - "Mainstream AI governance frameworks are designed for tech-native organisations, not for infrastructure, energy, or public sector delivery environments."
  - "The PMO and programme governance layer is almost always missing from AI implementation plans, creating audit and accountability gaps from day one."
  - "Regulated industries have rules and guidance of their own, including the FCA's Consumer Duty, Ofgem's AI guidance and the NCSC's AI security guidelines, that generic AI frameworks do not address."
  - "The most common failure mode is not technology failure. It is the absence of accountability structures that can interrogate and override AI outputs."
  - "AI governance must be built before implementation begins, not retrofitted once problems emerge."
faq:
  - question: "Why do mainstream AI governance frameworks fail in infrastructure organisations?"
    answer: "Mainstream frameworks were built for tech-native businesses with flat governance structures and rapid iteration cycles. Infrastructure organisations operate under multi-layer programme governance, stage gate approval processes, and sector-specific regulatory requirements that these frameworks simply do not address. The result is a governance model that runs parallel to, rather than through, the accountability structures that regulators and boards rely on."
  - question: "What is the PMO blind spot in AI governance?"
    answer: "Most AI governance frameworks focus on data governance, model governance, and output monitoring. They consistently omit programme governance, the layer that infrastructure PMOs care about most. When AI outputs feed into programme decisions without flowing through the PMO governance layer, those decisions become unauditable in the way that regulated programmes require."
  - question: "Which regulations apply to AI in infrastructure and energy organisations?"
    answer: "It depends on your sector and where you operate. UK data protection law applies wherever personal data is used. The FCA's Consumer Duty applies to firms serving retail customers. Ofgem's guidance on ethical AI use and the NCSC's guidelines for secure AI system development are good practice rather than law. The EU AI Act applies if you place an AI system on the EU market, or its output is used in the EU, and its main high-risk obligations now start in December 2027."
  - question: "What does a proper AI governance framework for infrastructure look like?"
    answer: "It must integrate with programme governance structures, be mapped to sector-specific regulatory obligations, address explainability at board level, be designed before implementation begins, and include a clear accountability chain for AI failure. Critically, it must be built alongside a capability development programme so that the governance structures are actually exercised by people with the knowledge to operate them."
  - question: "How should infrastructure organisations sequence AI adoption?"
    answer: "The correct sequence is: assess governance readiness first, design the governance framework second, identify use cases that can be responsibly adopted within that framework third, then implement. This feels slower but is faster in practice. It avoids the retrofitting cycle, regulatory intervention, and programme disruption that results from deploying without a governance foundation."
updated: 2026-12-26
sources:
  - label: "Ofgem: Ethical AI use in the energy sector (first published 2025, version 2 May 2026)"
    url: "https://www.ofgem.gov.uk/guidance/ethical-ai-use-energy-sector"
  - label: "National Cyber Security Centre: Guidelines for secure AI system development (2023)"
    url: "https://www.ncsc.gov.uk/collection/guidelines-secure-ai-system-development"
  - label: "European Commission: AI Act Explorer, the full text of the EU AI Act"
    url: "https://ai-act-service-desk.ec.europa.eu/en/ai-act-explorer"
  - label: "EU AI Act: what the 2026 amendments changed, and the new dates (artificialintelligenceact.eu)"
    url: "https://artificialintelligenceact.eu/ai-act-explorer/digital-omnibus/"
---
## The Problem Nobody Is Naming

When infrastructure organisations, energy companies, and public sector bodies begin exploring AI adoption, they are almost always handed a framework that was designed for a different kind of organisation.

The major consulting firms built their AI governance practices on the back of tech-native clients, consumer businesses, and financial services institutions with large data science teams and established digital functions. The frameworks that emerged from that work, useful as they are in those contexts, carry assumptions that do not survive contact with a major infrastructure programme.

They assume relatively flat governance structures. They assume digital teams who can interpret and act on AI outputs independently. They assume that accountability can be informal, that speed is always preferable to rigour, and that if something goes wrong, it can be rolled back quickly.

None of those assumptions hold in project-driven, regulated, delivery-intensive environments.

## What Makes Infrastructure Different

Infrastructure delivery organisations operate with governance structures that have evolved over decades of public accountability, regulatory oversight, and contractual obligation. A major capital programme does not move in sprints. It moves through stage gates, business case approvals, programme board reviews, and Treasury sign-offs. Every decision has an audit trail. Every material change requires documented justification.

When AI is introduced into this environment without a framework that respects those structures, the result is predictable: the AI capability runs in parallel to the governance model rather than through it. It becomes a shadow capability, one that informs decisions without being formally accountable for them.

This is not a minor compliance issue. It is a structural accountability gap.

### The PMO Blind Spot

Almost every AI governance framework produced by the major AI consultancies focuses on three layers: data governance, model governance, and output monitoring. These are legitimate and important. But they consistently omit the layer that infrastructure organisations care about most: programme governance.

The PMO in a major infrastructure programme is not simply a reporting function. It holds risk, manages change, maintains the RAID log, coordinates with the supply chain, and provides the single source of truth for programme health. If AI outputs, whether forecasts, risk assessments, schedule optimisations, or resource models, are feeding into programme decisions without flowing through the PMO governance layer, then those decisions are not auditable in the way that a regulated programme requires them to be.

The AI consultancy that does not understand this is not just selling you an incomplete solution. It is selling you a governance liability.

## The Regulatory Landscape Is Not Optional

Infrastructure and energy organisations operate under sector-specific regulatory frameworks that carry real consequences. Ofgem has published [good practice guidance on using AI in the energy sector](https://www.ofgem.gov.uk/guidance/ethical-ai-use-energy-sector). The FCA's Consumer Duty expects firms to give retail customers information they can understand, and that does not change when AI is involved. The NCSC has issued [guidelines for anyone building AI systems](https://www.ncsc.gov.uk/collection/guidelines-secure-ai-system-development), which operators of critical infrastructure can hold their suppliers to. The EU AI Act treats AI used as a safety component in critical infrastructure, such as the supply of water, gas or electricity, as high risk. It reaches UK organisations that place systems on the EU market or whose output is used there, and [its main high-risk obligations now apply from December 2027](https://artificialintelligenceact.eu/ai-act-explorer/digital-omnibus/).

Some of this is law and some is good practice. Either way, it is what an auditor or a regulator will reach for when they ask how you made a decision.

Generic AI governance frameworks, even well-designed ones, do not map to these sector-specific requirements. They address general principles, bias and fairness, explainability, data provenance, model monitoring, without addressing the specific standards that your regulator will apply to your organisation, in your sector, for your type of AI use.

### The Questions Your Regulator Will Ask

Before any AI capability is deployed in a regulated infrastructure environment, you should be able to answer the following:

**On accountability:** Who in the governance structure is formally accountable for AI outputs? How is that accountability documented? What authority do they have to override the system?

**On auditability:** Can you produce a complete audit trail of how an AI output was generated, what data it used, and what decision it informed? How long is that trail retained?

**On explainability:** Can you explain, in terms that a non-technical governance board can interrogate, why the system produced a particular output? Can you do this at the point of audit, not just at the point of implementation?

**On risk classification:** Have you classified your AI applications under the EU AI Act and relevant sector guidance? What conformity assessments or assurance steps have you completed?

If any of those questions cannot be answered clearly and completely, the governance framework is incomplete.

## Why Most AI Consultancies Will Not Tell You This

The mainstream AI consultancy business model is built around implementation. The value proposition is: we will help you deploy AI capabilities quickly. Governance, in that framing, is presented as something to be addressed in parallel, or later, or by someone else.

This is not malice. It is structural incentive. Implementation work generates revenue. Governance work, particularly the kind of slow, rigorous, board-level governance design that infrastructure organisations need, is less commercially attractive and harder to productise.

The result is an industry that is very good at helping organisations deploy AI, and considerably less good at helping them govern it in the environments where governance matters most.

### The Retrofitting Problem

The single most expensive mistake an infrastructure organisation can make with AI is to deploy first and govern later.

When governance is retrofitted, you are working against already-embedded processes, entrenched habits, and often contractual commitments that assumed a governance-free AI capability. Re-engineering accountability structures after the fact is significantly harder than building them in from the start. It typically requires re-running assurance activities, re-engaging procurement and legal, re-briefing the programme board, and sometimes pausing operational capabilities while governance structures are rebuilt.

The cost, in time, in money, and in organisational trust, is substantial.

## What a Proper Governance Framework Looks Like in This Context

An AI governance framework designed for a project-driven, regulated infrastructure environment has to do several things that generic frameworks do not.

**It must integrate with the programme governance structure.** AI outputs that inform programme decisions must flow through defined governance channels with documented ownership. The programme director, the PMO lead, and the relevant workstream leads must have defined roles in the AI governance model, not just the data science team.

**It must be mapped to your specific regulatory obligations.** Not AI regulation in general, but the specific standards that apply to your sector, your type of organisation, and your intended AI use cases. This requires sector knowledge that many AI consultancies simply do not have.

**It must address explainability at the board level.** Not just technical explainability, but the ability of a governance board to understand, interrogate, and override AI outputs without needing a data science background. This is a design challenge, not just a technical one.

**It must be designed before implementation begins.** The governance framework is not a wrapper that goes around an existing AI capability. It is the structure within which the capability is designed, built, tested, and operated.

**It must include a clear accountability chain for AI failure.** What happens when an AI output is wrong, misleading, or harmful? Who is accountable? What is the escalation path? What are the remediation procedures? These questions must have documented answers before any AI capability goes live.

## The Sequencing Question

For most infrastructure organisations, the right sequencing for AI adoption is not: identify a use case, deploy the capability, build the governance. It is: assess governance readiness, design the governance framework, identify use cases that can be responsibly adopted within that framework, then implement.

This sequencing feels slower. In practice, it is faster, because it avoids the retrofitting cycle, the regulatory intervention, and the programme disruption that results from deploying AI without a governance foundation.

It also builds organisational confidence. Infrastructure organisations are risk-aware by nature. Leaders who can demonstrate that AI adoption is being managed with the same rigour as the rest of the programme are far more likely to secure board approval, investor confidence, and regulatory permission than those presenting an implementation plan without a governance model.

## Connecting Governance to Capability Building

AI governance is not a set of policies that sits in a drawer. It is a live capability that has to be exercised, tested, and maintained by people who understand it. This means that the governance framework and the [capability building programme](/how-we-work/) must be designed together, not in sequence.

Governance structures that are not supported by human capability to operate them are theoretical, not functional. The board that approves an AI governance framework but whose members cannot interrogate an AI recommendation is providing formal oversight without substantive oversight. That distinction matters, particularly when regulators begin to ask questions.

The organisations that get this right design the governance framework, the training programme, and the implementation plan as a single integrated piece of work. The result is a governance capability, not just a governance document.

## What to Do Next

If your organisation is beginning to explore AI adoption, the first step is an honest assessment of your current governance readiness. Not a technology assessment, a governance assessment.

That assessment should cover: the maturity of your data governance practices, the clarity of your accountability structures, the extent to which your regulatory obligations have been mapped to AI risk, and the degree to which your programme governance model is designed to accommodate AI inputs.

From that baseline, a realistic and responsible AI adoption roadmap can be built. One that respects the way your organisation actually works, meets the standards your regulator will apply, and delivers AI capability that your governance board can stand behind.

That is what AI governance in infrastructure delivery actually requires. Most AI consultancies are not positioned to deliver it. The ones that are tend to be the ones who understand your industry as well as they understand AI.
