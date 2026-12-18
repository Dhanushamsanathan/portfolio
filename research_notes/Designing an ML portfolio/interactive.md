# Interactive explanations for speech and 3D

## Which examples use interaction to teach?

### Takeaway
Give visitors one thing to change, show the consequence beside it, and tell them what to notice. One well-chosen example of a real design choice can explain the engineering better than an animation alone.

### Cited Findings
- Bartosz Ciechanowski lets readers change the size of a container and see the effect in a graph of collisions. The visual and the measurement respond to the same input. [Sound](https://ciechanow.ski/sound/)
- His aerodynamics essay first makes moving air visible through everyday objects. Slowing time gives readers a way to inspect what happened. [Airfoil](https://ciechanow.ski/airfoil/)
- Academo’s analyzer offers preset audio examples, a spectrogram and a pause control. Its explanation tells readers how to interpret color. [Spectrum Analyzer](https://academo.org/demos/spectrum-analyzer/)
- Wattenberg, Viégas and Johnson vary a projection parameter on recognizable datasets to show how easy it is to misread results. They also show the consequences of stopping optimization early. [How to Use t-SNE Effectively](https://distill.pub/2016/misread-tsne/)

### Inferences
- Make speech recognition memorable through a single bilingual example. Show the Tamil sentence with one English term retained, then let visitors highlight that term and see why keeping the original wording matters. If the example is written for the portfolio, label it illustrative. Avoid simulated before-and-after claims. Only use clips approved for public release.
- In Flight Lab give a precise task such as holding rotor speed steady and changing blade tilt. Ask visitors to observe the lift indicator, with a still image and text explanation for people unable to run WebGL. Label it a simplified classroom model.
- Let each hero mode lead to a case where that signal matters. Use the sample sales objection to illustrate conversation coaching and the camera check to illustrate lesson progression.

### Gaps
- These sources demonstrate techniques. They do not measure hiring outcomes for Dhanush or authenticate his model outputs.

## Which design skills and concrete quality standards apply?

### Takeaway
Use one distinctive interaction as the focal point. Make the work readable, operable and verifiable without requiring visitors to run a demanding live environment.

### Cited Findings
- Anthropic’s design skill recommends deriving identity from the subject, concentrating attention on a distinctive element and using automatic animation sparingly. These are creative recommendations. [Frontend design skill](https://raw.githubusercontent.com/anthropics/skills/main/skills/frontend-design/SKILL.md)
- Google’s good Core Web Vitals thresholds are LCP at most 2.5 seconds, INP at most 200 milliseconds and CLS at most 0.1. Evaluate all three at the 75th percentile, separating mobile and desktop users. [Web Vitals](https://web.dev/articles/vitals)
- WCAG 2.2 requires keyboard operation with an exception for inherently path-dependent input. Nonessential automatically moving information displayed alongside other material for more than five seconds needs a way to pause, stop or hide it. [Keyboard](https://www.w3.org/TR/WCAG22/#keyboard) and [Pause, Stop, Hide](https://www.w3.org/TR/WCAG22/#pause-stop-hide)
- Level AA includes a single-pointer alternative to dragging and a minimum pointer target of 24 × 24 CSS pixels, subject to the stated exceptions including equivalent controls or adequate spacing. [Dragging Movements](https://www.w3.org/TR/WCAG22/#dragging-movements) and [Target Size](https://www.w3.org/TR/WCAG22/#target-size-minimum)

### Inferences
- Keep the 3D runtime off the initial route, reserve space for imagery, and test on a real phone. Offer focusable controls for navigation, animation pause and key viewpoints. Replace the continuously moving tools list with groups tied to projects or offer a pause control.
- In addition to browser checks, manually try keyboard navigation and exit, reduced motion, light and dark themes, WebGL unavailable and no audio. Publish an accessible text explanation near each demo.

### Gaps
- Field performance data and independent accessibility audits are unavailable. A successful local browser test cannot certify real-user thresholds, WCAG conformance or a world ranking.
