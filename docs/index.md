---
hide:
  - toc
---

# Practical Control Systems in Python

A hands-on course in practical PID control using Python simulations. Start
with a mass–spring–damper, explore windup on a heater, and test feedforward,
anti-windup, and rate limiting on a DC motor. Finish with cascaded quadcopter
altitude control.

Start with [Module 0](module-0-environment.md) to set up your environment.

<style>
  body:has(#pid-playground) .md-main__inner {
    max-width: 96rem;
  }

  #pid-playground {
    display: block;
    width: 100%;
    height: 56rem;
    border: 0;
  }
</style>

<iframe id="pid-playground" data-fit-frame src="pid-playground.html" title="PID tuning playground"></iframe>
