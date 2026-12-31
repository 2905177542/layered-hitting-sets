# Computational checks for Singleton witnesses and interval packings in layered hitting sets

This supplement contains finite checks for selected statements in the eight-page manuscript. The general results are proved in the paper. The finite examples overlap across programs and should not be pooled as independent observations.

[Back to the paper](README.md)

## Reproduce the outputs

Use Node.js 24.24.0 for the same console formatting as the reference run. No additional packages or network access are needed. From the extracted directory run

~~~sh
node run-checks.cjs
~~~

The runner executes each program in a separate Node process and compares its output with the corresponding plain-text file in checks/. Line endings and surrounding whitespace are ignored. An output mismatch can also be caused by a change in how a Node version formats arrays or objects. To inspect a single check, for example the two-object calculation, run

~~~sh
node checks/pair-gap.cjs
~~~

## Reading the checks

| Programs | Scope |
|---|---|
| layers, partitions | Small incidence systems, omission bounds, and identifications of positions. The latter also compares singleton witnesses with positions common to every feasible set. |
| verify-path, check-packing, chains | Interval supports, packing bounds and examples with shared positions and adjacent residual edges. The older example label 3.2 in check-packing refers to Example 1.2 of the current manuscript. |
| pair-gap, small-lines, layouts | Proposition 3.1, Corollary 3.1 and examples. In layouts, D and E are the two four-row patterns of Example 3.2. The pattern C is Example 3.3. |
| weight-sets | The finite weight tests and obstruction family in Section 4. |
| graph, edge-labels | Connected supports in Section 5 and the intersection formula in Section 7. |
| word, verify | The comparison model and local shift formula in Section 6. The runner uses 16 as the size limit for verify. |

The checks use only synthetic mathematical instances. Some programs reduce equivalent cases or reuse calculations for identical signatures. The source comments specify the parameter ranges and the interpretation of the outputs.

OpenAI's ChatGPT was used to develop the verification programs. A successful automated run does not certify the proofs or constitute independent human verification.
