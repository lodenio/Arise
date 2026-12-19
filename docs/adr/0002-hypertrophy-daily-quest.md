# ADR 0002: Hypertrophy-Focused Daily Quest Design

- **Status**: Accepted
- **Date**: 2026-12-19

## Context

In the Solo Leveling story, the Daily Quest (_Getting Ready to Become Powerful_) prescribes 100 push-ups, 100 curl-ups, 100 squats, and a **10 km run** every day. For skinny / hardgainer users whose primary goal is **muscle hypertrophy and healthy weight gain**, mandatory high-volume endurance running creates an excessive calorie deficit and hampers recovery.

## Decision

Preserve the exact visual layout, urgency timer (`GREEN → YELLOW → RED`), and penalty/reward loop of `QUEST DIRECTIONS`, while tailoring default Daily Quest tasks to **hypertrophy and recovery**:

1. **Resistance Training**: Compound push, pull/row, squat, and core movements scaled with progressive overload (`getProgressiveOverloadTarget`) and capped for recovery safety.
2. **Nutrition Surplus**: Track daily protein intake (`GRAMS`) alongside training rows.
3. **Recovery**: Track sleep (`HOURS`), linking directly to the System's `FATIGUE` and regeneration mechanics.

## Consequences

- Users build lean muscle mass rather than burning out in a calorie deficit.
- All 5 core stats (`STR`, `VIT`, `AGI`, `INT`, `SEN`) map naturally to real training, nutrition, and consistency habits.
