---
name: everyday-focus
description: Plan and render a continuous Three.js move from an everyday object to one feature, its fine detail and back. Use for studio explainers, macro or micro close-ups, cutaways, camera framing and phone review.
---

Read STUDIO.md and the episode VISUAL_SPEC.md. Use the studio scene builder and tests/focus/pencil.js as a camera example only. Keep the actual subject, materials and location unique.

Pick one visible point that answers the question. Show the whole object in use, give the eye a moment to find the point, then approach it. Keep one landmark and the same screen direction. At macro distance show how the point relates to its surroundings. At micro distance show one causal action. Hold still through contact. Return along the same line, repeat the everyday action and show the result. Skip unnecessary magnification. Clearly identify illustrative microscopic effects and verify their scale.

Inside createScene's build callback accept focus. Construct the move once. Use a real child of the same scene graph as part, a local Vector3 for point, a world Vector3 for center and a direction from the subject toward the camera. The three widths describe visible world units horizontally at the focus plane. The six increasing seconds mark approach start, macro arrival, micro approach, micro arrival, pullback start and wide arrival.

    const track = focus({part: featureMesh, point: localContact, center: wideTarget,
      direction: viewDirection, widths: [5.6, 1.45, .235], times: [.35, 1.55, 2.1, 3, 3.75, 4.85]});
    return seconds => {
      poseSubject(seconds);
      track(seconds);
    };

Replace sample spans and timings with measurements and narration cues. Set the initial camera aspect and lens before creating the track. Use absolute time. Never animate a second camera over it. Keep symmetry-breaking marks visible. If an outer shell blocks sight, open a localized cutaway on that same object while retaining its rim. Never substitute a floating unrelated assembly or crop a screenshot.

Inspect entrance, midpoint, closest view, pullback midpoint and end on the muted phone copy. Check occlusion, contact, clipping, flicker and caption overlap. Re-render if the viewer loses the point. Record timestamps in the review notes.
