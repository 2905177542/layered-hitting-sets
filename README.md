# Singleton witnesses and interval packings in layered hitting sets

**Working paper v1 · Shared by Kai Zhang · Independent Researcher**

[Read the eight-page draft](paper.pdf) · [LaTeX source](paper.tex) · [Verification programs](checks/) · [中文简介](#中文简介)

This is an AI-assisted research draft for discussion. It has not undergone external peer review. Independent verification of the proofs and originality is still needed.

## How much can singleton witnesses miss?

Suppose a test can be satisfied by inspecting any one of several active objects. If it contains exactly one active object, that object's position must be inspected. How far can the greatest number of positions certified this way fall short of the worst minimum inspection cost?

Take six tests in order. Four objects occur on the intervals [1,2], [2,3], [4,5] and [5,6]. Give each layer-object pair a distinct position. Each layer misses three tests. Moving those omissions changes the answer.

| Tests missed by layer 1 | Tests missed by layer 2 | Worst minimum cost W | Largest singleton count B | Gap W − B |
|---|---|---:|---:|---:|
| 1, 2, 3 | 4, 5, 6 | 4 | 4 | 0 |
| 1, 3, 5 | 2, 4, 6 | 6 | 4 | 2 |

In the second pattern, one layer sees the endpoints of each three-test block and the other sees the middle. The middle test requires an extra position but does not specify which of two positions to choose. The two maxima are taken separately over active sets.

## Where to start

- **Section 3** gives the interval packing bound, the two-object formula, and the four- and five-test examples.
- **Section 4** asks which weights suffice to detect failure of universal equality.
- **Section 6** applies the model to detecting copying errors in a known word.
- **Section 7** asks which four-layer observation patterns attain the packing lower bound.

## Run the checks

With Node.js 24.24.0, run these commands from the repository root. The first reproduces the six-test example above. The second runs all twelve programs and compares their output with the reference files. No third-party Node modules are required.

```sh
node checks/verify-path.cjs
node run-checks.cjs
```

See [the check descriptions](CHECKS.md) for the scope of each program. To compile the paper, use `tectonic paper.tex`. The first compilation may download standard TeX resources.

## Research process

Kai Zhang set the research direction and requested successive rounds of review. OpenAI's ChatGPT developed the mathematical model, conjectures, proofs and verification code, assisted with the literature search, and drafted and revised the text. The automated checks cover finite cases. Corrections, counterexamples and references to prior work are welcome.

## 中文简介

这项研究从一个答题卡问题开始。如果连续一段答案抄偏了一格，要核对多少个位置才能保证发现所有看得出来的错位？第 6 节给出了这个问题的精确公式。

论文进一步讨论多层检查中，单靠只有一个有效对象的测试，最多会低估多少检查量。上表中两层各漏掉三项测试，连续遗漏和交替遗漏的差值分别为 0 和 2。

这是由张凯提出研究方向、借助 ChatGPT 完成数学建模、推导、程序与写作的研究草稿，尚未经过外部同行评审。欢迎指出证明漏洞、提供反例或补充已有文献。
