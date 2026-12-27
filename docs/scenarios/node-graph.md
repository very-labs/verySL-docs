# Typed Node Graph & Sequential Flow

Plain `.vsl` text directly encodes an ordered, strongly typed dataflow graph. Inside a sequential body `=> [ ... ]`, statements are addressed positionally as `#0`, `#1`, `#2` and lowered with full Thread provenance.

![Scenario 3: Typed Node Graph & Sequential Body](/assets/scenario-node-graph.png)

## Step-by-Step Evaluation

Given `Agility = 15, Base = 25`, `#0 Add` produces `40`, `#1 Multiply(40, 2)` produces `80`, and `#2 <- #1` returns `80`.

![Plain Text IS a Typed Dataflow Graph](/assets/anim-dataflow.webp)

Source example: [`examples/02-graph.vsl`](https://github.com/very-labs/verySL/blob/main/examples/02-graph.vsl).
