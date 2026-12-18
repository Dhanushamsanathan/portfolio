# Let visitors try the engineering decisions

Dhanush’s strongest portfolio story is **how machines handle everyday conversations in Chennai**. A caller can switch from Tamil to English halfway through a request, a sales rep can miss the point of an objection, and a tutor can mistake a blurry camera frame for a completed step. Each situation gives visitors a reason to explore the engineering. Lead with the bilingual example, keep AI Mentor prominent as evidence of product leadership, and let Flight Lab demonstrate 3D craft on demand. A hiring manager should be able to share any one of these projects without walking a colleague through the homepage. The next investment with the most value is a small, reproducible example of model behavior.

## Give the homepage two speeds

Yogi Suria offers both a chapter-based experience and a conventional portfolio. Bruno Simon lets visitors drive through his work and offers behind-the-scenes explanations of how he built it ([Yogi Suria](https://ysuriadesign.co/), [Bruno Simon](https://bruno-simon.com/)). Both approaches make the medium part of the introduction. Anthropic’s design guidance similarly recommends deriving visual identity from the subject and using automatic motion sparingly ([Frontend design](https://raw.githubusercontent.com/anthropics/skills/main/skills/frontend-design/SKILL.md)).

For Dhanush, the new **Voice, Vision and Language** controls give the animated form a purpose. Each leads to a relevant case study. Someone scanning quickly can use the work index, résumé and contact links. Someone curious about language can open Tamil STT directly and send the link to a colleague. With six projects, the titles and short descriptions already support scanning. Additional filters would add an unnecessary decision.

## Make one sentence the signature interaction

Jay Alammar starts with a translation example before introducing the Transformer’s internal structure. Bartosz Ciechanowski lets readers change a physical property and see a graph respond alongside the simulation ([The Illustrated Transformer](https://jalammar.github.io/illustrated-transformer/), [Sound](https://ciechanow.ski/sound/)). Both give readers something specific to watch.

In the portfolio’s sentence **“நாளைக்கு meeting link அனுப்ப முடியுமா?”**, the words “meeting link” stay in English. Switching to Romanized Tamil changes the script. Translating the sentence into English removes the evidence that the speaker changed languages. That distinction gives a nontechnical visitor a way to understand why transcript conventions matter. Keep the example labeled as illustrative.

The next step is to publish a recording cleared for public use, its human-reviewed transcript and the model’s raw output. Show one mismatch and explain how the evaluation handles it. Whisper and AI4Bharat document inference choices and model scope separately ([Whisper large-v3](https://huggingface.co/openai/whisper-large-v3), [IndicConformer](https://huggingface.co/ai4bharat/indic-conformer-600m-multilingual)). Dhanush’s adaptation needs its own evidence. A single example demonstrates behavior, while an accuracy claim requires a documented evaluation set and scoring method.

## Give each project a different job

Brendan Bycroft introduces his LLM visualization with a preview and opens the detailed experience separately. Simon Willison pairs working tools with a record of their development ([Bycroft’s portfolio](https://bbycroft.net/), [LLM visualization](https://bbycroft.net/llm), [Willison’s tools](https://tools.simonwillison.net/)). These patterns help visitors move from trying a product to inspecting how it works.

**AI Mentor** should establish ownership. After the scripted coaching exercise, explain which parts Dhanush led and how the team lets a failed evaluation run again without repeating the call. **AI Tutor** should demonstrate judgment. Show what the tutor does when it cannot see a fold clearly. **Flight Lab** should invite an experiment. Hold rotor speed steady, change blade tilt and watch the lift indicator. Keep the classroom-model limitation, a still preview and the separate launch so visitors can understand the lesson even without WebGL.

## Judge quality on real devices

Check whether a keyboard user can choose a discipline, open a case, copy its link, dismiss it and resume at the original control. Verify that pausing motion leaves the examples usable. Provide a single-pointer alternative for essential drag actions where applicable ([WCAG keyboard guidance](https://www.w3.org/TR/WCAG22/#keyboard), [motion controls](https://www.w3.org/TR/WCAG22/#pause-stop-hide), [dragging alternatives](https://www.w3.org/TR/WCAG22/#dragging-movements)).

After deployment, evaluate mobile and desktop separately at the **75th percentile**. Google’s good thresholds are **2.5 seconds** for Largest Contentful Paint, **200 milliseconds** for Interaction to Next Paint and **0.1** for Cumulative Layout Shift ([Web Vitals](https://web.dev/articles/vitals)). These are measurement targets. Local browser checks alone cannot establish field performance or full accessibility conformance.

## Conclusion

Run a short test with an ML hiring manager and a prospective client. Ask each to find a project they would forward, explain what Dhanush personally contributed and send the relevant link. If they remember the animation but cannot explain the work, revise the first example. If they can describe the engineering decision and know what they would ask Dhanush next, the design has earned their attention.
