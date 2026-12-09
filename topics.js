window.PORTFOLIO_TOPICS = {
  projects: {
    urop: { title: 'LUT neural networks', href: 'project-lut.html', image: 'assets/cifar-pareto.jpg', alt: 'CIFAR-10 accuracy versus estimated input-pin reduction', description: 'Pruning and packing analysis for LUT-CNNs, a threshold-tie correction, and a RadioML port. Hardware costs are analytical estimates, not board measurements.' },
    systolic: { title: 'Systolic array', href: 'project-systolic.html', image: 'assets/systolic-wave.jpg', alt: 'Cycle trace of a 4 by 4 systolic array', description: 'A 4 × 4 Verilog array with a cycle-level trace to inspect the wavefront and latency.' },
    pipeline: { title: 'LUT vs MAC', href: 'project-pipeline.html', description: 'A controlled RTL comparison of LUT and MAC inference pipelines.' },
    tool: { title: 'Design-space tool', href: 'project-tool.html', description: 'A decision tool for feasibility checks, Pareto reduction and recommendations under design constraints. Its displayed example uses synthetic data.' },
    foundation: { title: 'Digital IC flow', href: 'project-ic.html', description: 'UROP1000 RTL exercises and study of the Tiny Tapeout workflow.' }
  },
  branches: [
    {
      id: 'models', title: 'Models & experiments', color: '#3E6F9E',
      description: 'Model work spans LUT-CNN experiments and classification on image and wireless IQ data.',
      topics: [
        { id: 'compression', title: 'LUT-CNN compression', description: 'Compared pruning and packing choices in an inherited LUT-CNN workflow.', limits: 'The UROP began from an existing PyTorch training and pruning framework. Hardware costs are analytical estimates, not FPGA measurements.', projects: ['urop'], modes: ['Analyzed', 'Experimented'], children: [
          { id: 'pruning', title: 'Pruning', description: 'Ran sparsity settings and corrected a threshold-tie bug so target sparsity was met.', limits: 'Extended an inherited pipeline; this was not a new training framework.', projects: ['urop'], modes: ['Analyzed', 'Experimented'] },
          { id: 'packing', title: 'Packing', description: 'Compared LUT packing settings alongside model accuracy.', limits: 'Pin and slice reductions are analytical estimates, not synthesis or board results.', projects: ['urop'], modes: ['Analyzed', 'Experimented'] }
        ] },
        { id: 'classification', title: 'Classification experiments', description: 'Applied the LUT-based workflow to CIFAR-10 images and RadioML IQ signals.', limits: 'Experiments were run within the UROP project using project-specific workflows.', projects: ['urop'], modes: ['Experimented'], children: [
          { id: 'cifar', title: 'CIFAR-10', description: 'Studied LUT-CNN accuracy while varying pruning and packing settings.', limits: 'Used an existing training/pruning pipeline; hardware cost was estimated analytically.', projects: ['urop'], modes: ['Analyzed', 'Experimented'] },
          { id: 'radioml', title: 'RadioML IQ', description: 'Ported the hardware-aware workflow to 1-D IQ modulation classification using LUT operators.', limits: 'Project-specific RadioML classification experiments.', projects: ['urop'], modes: ['Implemented', 'Experimented'] }
        ] }
      ]
    },
    {
      id: 'digital', title: 'Digital systems', color: '#0E7C86',
      description: 'Small RTL structures, data movement, and digital IC workflow study.',
      topics: [
        { id: 'rtl', title: 'RTL structures', description: 'Built and compared small RTL datapaths and developed an FSM exercise.', limits: 'Small designs and exercises; later physical implementation stages are not confirmed.', projects: ['pipeline', 'foundation'], modes: ['Implemented', 'Explored'], children: [
          { id: 'fsm', title: 'FSM', description: 'Developed a digital-lock FSM exercise during UROP1000.', limits: 'An early RTL exercise; no completed physical implementation is verified.', projects: ['foundation'], modes: ['Implemented', 'Explored'] },
          { id: 'datapath', title: 'Datapath', description: 'Compared LUT and MAC inference datapaths under matched conditions.', limits: 'A compact RTL comparison evaluated through simulation and traces.', projects: ['pipeline'], modes: ['Implemented', 'Analyzed'] }
        ] },
        { id: 'systolic-dataflow', title: 'Systolic dataflow', description: 'Implemented a 4×4 array and inspected processing elements and operand movement cycle by cycle.', limits: 'Small-scale implementation; timing closure and STA were not established.', projects: ['systolic'], modes: ['Implemented', 'Analyzed'], children: [
          { id: 'pe', title: 'Processing elements', description: 'Built the array from processing elements that pass operands and accumulate partial sums.', limits: 'The evidence is the 4×4 RTL implementation and its simulation trace.', projects: ['systolic'], modes: ['Implemented'] },
          { id: 'operand-movement', title: 'Operand movement', description: 'Traced how inputs move through the array as a wavefront.', limits: 'Trace-based inspection of this compact design.', projects: ['systolic'], modes: ['Analyzed'] }
        ] },
        { id: 'ic-workflow', title: 'Digital IC workflow', description: 'Completed documented RTL exercises and studied the Tiny Tapeout RTL-to-GDS workflow.', limits: 'The progress report lists synthesis and place-and-route as next steps; later completion is not verified.', projects: ['foundation'], modes: ['Implemented', 'Explored'], children: [
          { id: 'rtl-exercises', title: 'RTL exercises', description: 'Worked through RTL exercises including a clocked adder and FSM.', limits: 'Coursework evidence; no completed chip or GDS result is claimed.', projects: ['foundation'], modes: ['Implemented'] },
          { id: 'flow-study', title: 'Flow study', description: 'Studied the stages in the Tiny Tapeout RTL-to-GDS workflow.', limits: 'Workflow study only; physical-design completion is not verified.', projects: ['foundation'], modes: ['Explored'] }
        ] }
      ]
    },
    {
      id: 'evidence', title: 'Evidence & decisions', color: '#8A5E9C',
      description: 'Analysis and checks that help interpret model behavior, RTL behavior, and design choices.',
      topics: [
        { id: 'model-diagnosis', title: 'Model diagnosis', description: 'Inspected class-level errors, performance by SNR, and confidence margins.', limits: 'Offline analysis of evaluated RadioML runs; margin diagnostics are not calibrated uncertainty estimates.', projects: ['urop'], modes: ['Analyzed'], children: [
          { id: 'class-errors', title: 'Class errors', description: 'Inspected confusion patterns to identify modulation classes that were misclassified.', limits: 'Findings apply to the evaluated datasets and runs only.', projects: ['urop'], modes: ['Analyzed'] },
          { id: 'snr', title: 'SNR breakdown', description: 'Compared accuracy across classes and signal-to-noise ratios.', limits: 'Offline analysis; no receiver hardware measurement.', projects: ['urop'], modes: ['Analyzed'] },
          { id: 'confidence', title: 'Confidence margins', description: 'Built margin diagnostics as part of the RadioML failure-analysis tooling.', limits: 'Margin diagnostics, not calibrated uncertainty estimates.', projects: ['urop'], modes: ['Analyzed'] }
        ] },
        { id: 'rtl-checks', title: 'RTL verification', description: 'Used cycle traces and latency measurements to inspect small RTL designs.', limits: 'Simulation and trace-based checks of these projects.', projects: ['systolic', 'pipeline'], modes: ['Analyzed', 'Experimented'], children: [
          { id: 'cycle-trace', title: 'Cycle trace', description: 'Used VCD and cycle-level traces to inspect the systolic wavefront and behavior.', limits: 'Trace-based checks of the 4×4 implementation.', projects: ['systolic'], modes: ['Analyzed'] },
          { id: 'latency', title: 'Latency', description: 'Measured systolic cycle latency and event-based LUT/MAC pipeline latency.', limits: 'Results are specific to these compact designs and comparison conditions.', projects: ['systolic', 'pipeline'], modes: ['Analyzed', 'Experimented'] }
        ] },
        { id: 'design-decisions', title: 'Design decisions', description: 'Compared trade-offs and implemented feasibility, Pareto, and weight-sensitivity checks.', limits: 'The design-space tool demonstrates its decision process with synthetic sample data, not real RTL outputs.', projects: ['urop', 'tool'], modes: ['Analyzed', 'Implemented'], children: [
          { id: 'feasibility', title: 'Feasibility checks', description: 'Screened candidate rows against stated constraints.', limits: 'Tool behavior shown with synthetic sample data, not an applied hardware design.', projects: ['tool'], modes: ['Implemented'] },
          { id: 'pareto', title: 'Pareto trade-offs', description: 'Compared UROP accuracy and estimated hardware cost; implemented Pareto reduction in the tool.', limits: 'UROP costs are analytical estimates; the tool example uses synthetic data.', projects: ['urop', 'tool'], modes: ['Analyzed', 'Implemented'] },
          { id: 'weight-sensitivity', title: 'Weight sensitivity', description: 'Showed how scoring weights affect the tool recommendation.', limits: 'Uses synthetic sample data and does not establish improved real-world decisions.', projects: ['tool'], modes: ['Implemented'] }
        ] }
      ]
    }
  ],
  tools: [
    { id: 'python', title: 'Python', description: 'Used for UROP analysis, systolic trace plotting, and the design-space tool.', scope: 'This names work supported by the project materials; it does not imply RTL was fed into the tool.', projects: ['urop', 'systolic', 'tool'], links: ['model-diagnosis', 'cycle-trace', 'design-decisions'] },
    { id: 'pytorch', title: 'PyTorch', description: 'Used in the inherited UROP framework and RadioML workflow.', scope: 'The UROP continued an existing training and pruning framework.', projects: ['urop'], links: ['compression', 'radioml'] },
    { id: 'pandas', title: 'pandas', description: 'Used for UROP analysis and the design-space tool.', scope: 'The tool demonstrates analysis of a synthetic sample dataset.', projects: ['urop', 'tool'], links: ['model-diagnosis', 'design-decisions'] },
    { id: 'verilog', title: 'Verilog', description: 'Used in the systolic array, LUT-vs-MAC comparison, and Digital IC RTL exercises.', scope: 'The projects cover small RTL implementations and coursework exercises.', projects: ['systolic', 'pipeline', 'foundation'], links: ['systolic-dataflow', 'rtl', 'ic-workflow'] },
    { id: 'icarus', title: 'Icarus Verilog', description: 'Used to simulate the systolic array and LUT-vs-MAC comparison.', scope: 'Simulation evidence for these compact RTL projects.', projects: ['systolic', 'pipeline'], links: ['rtl-checks', 'systolic-dataflow'] },
    { id: 'streamlit', title: 'Streamlit', description: 'Used to build the design-space tool interface.', scope: 'The interface displays feasibility, Pareto, and weight-sensitivity behavior using synthetic sample data.', projects: ['tool'], links: ['design-decisions'] }
  ]
};
