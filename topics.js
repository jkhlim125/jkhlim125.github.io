// Skill map data: four areas, topics, and skills with their evidence.
// evidence: 'project' = used in a portfolio project, 'lab' = hands-on course lab, 'studied' = course or report study only.
window.PORTFOLIO_TOPICS = {
  projects: {
    urop: { title: 'LUT neural networks', href: 'project-lut.html', image: 'assets/thumb-lut.png', alt: 'CIFAR-10 accuracy versus estimated input-pin reduction', description: 'UROP1100: pruning and packing analysis for LUT-CNNs, a threshold-tie correction, and a RadioML port. Hardware costs are analytical estimates, not board measurements.' },
    systolic: { title: 'Systolic array', href: 'project-systolic.html', image: 'assets/thumb-systolic.png', alt: 'Cycle trace of a 4 by 4 systolic array', description: 'A 4 × 4 Verilog array with a cycle-level trace to inspect the wavefront and latency.' },
    pipeline: { title: 'LUT vs MAC', href: 'project-pipeline.html', description: 'A controlled RTL comparison of LUT and MAC inference pipelines.' },
    tool: { title: 'Design-space tool', href: 'project-tool.html', description: 'A design-space dashboard for feasibility checks and Pareto fronts across devices. It runs on HW-NAS-Bench (15,625 cells, six devices), the UROP runs, or your own CSV.' },
    foundation: { title: 'Digital IC flow', href: 'project-ic.html', description: 'UROP1000 Verilog exercises and study of the Tiny Tapeout workflow.' }
  },
  // The internship and other experience that skills also come from (no page of their own).
  sources: {
    coursework: { kind: 'course', title: 'Coursework', name: 'HKUST courses and course labs', description: 'Things learned in HKUST courses, with labs where there was hands-on work.' },
    rlwrld: { kind: 'work', title: 'RLWRLD internship', name: 'Technical Strategist intern, RLWRLD (Jun to Dec 2026)', description: 'Robot foundation-model company. Worked on human demonstration data for robot learning.' },
    ge: { kind: 'exercise', title: 'GE Aerospace job simulation', name: 'GE Aerospace job simulation on Forage (Jan 2026)', description: 'Virtual job simulation on electrical distribution systems.' }
  },
  branches: [
    {
      id: 'ml', title: 'Machine learning', color: '#3E6F9E',
      description: 'LUT-based neural networks, model training and the diagnosis of what a trained model gets wrong.',
      items: [
        { id: 'lut-nn', title: 'LUT neural networks', description: 'Networks whose operators map onto FPGA lookup tables, studied in UROP1100.', children: [
          { id: 'lut-pipeline', title: 'LUT-CNN training pipeline', evidence: 'project', source: 'Analyzed the inherited PyTorch training and pruning pipeline.', scope: 'The framework existed before the project; this is analysis and extension, not a new framework.', projects: ['urop'] },
          { id: 'pairing', title: 'Similarity-based pairing', evidence: 'project', source: 'Analyzed and ran the existing pairing step of the pipeline.', projects: ['urop'] },
          { id: 'bib', title: 'BIB regularization', evidence: 'project', source: 'Analyzed and ran the existing regularizer across configurations.', projects: ['urop'] },
          { id: 'sensitivity-pruning', title: 'Sensitivity pruning', evidence: 'project', source: 'Ran pruning across sparsity settings in 40 logged training runs.', projects: ['urop'] },
          { id: 'pruning-fix', title: 'Pruning correctness fix', evidence: 'project', source: 'Fixed a threshold-tie bug so pruning met the exact target (682 → 691).', projects: ['urop'] },
          { id: 'packing', title: 'LUT packing', evidence: 'project', source: 'Compared packing settings against accuracy and estimated pin and slice reduction.', scope: 'Pin and slice figures are analytical estimates, not synthesis or board results.', projects: ['urop'] },
          { id: 'hardening', title: 'Hardening schedule', evidence: 'project', source: 'Separated conv-LUT hardening from activation hardening in the RadioML port.', projects: ['urop'] },
          { id: 'lut-operator', title: 'Custom LUT operator', evidence: 'project', source: 'Adapted LUTConv1d to 1-D IQ input for the RadioML port.', projects: ['urop'] }
        ] },
        { id: 'training', title: 'Training & evaluation', description: 'Building, training and comparing models.', children: [
          { id: 'pytorch', title: 'PyTorch', evidence: 'project', source: 'Main framework for the UROP training and analysis code. At RLWRLD, set up and debugged PyTorch builds for NVIDIA’s video-to-data pipeline.', projects: ['urop'], sources: ['rlwrld'] },
          { id: 'cnn-1d', title: '1-D CNN', evidence: 'project', source: 'Built the RadioML baseline CNN (60.36%).', projects: ['urop'] },
          { id: 'two-branch', title: 'Two-branch CNN', evidence: 'project', source: 'Built a two-branch RadioML variant (61.90%).', projects: ['urop'] },
          { id: 'ablation', title: 'Ablation design', evidence: 'project', source: 'Compared pruning-first with a no-prune control under full hardening (40% vs 29%).', projects: ['urop'] },
          { id: 'sweeps', title: 'Training sweeps', evidence: 'project', source: 'Ran 40 logged training runs across sparsity and packing settings, 38 with accuracy recorded, one seed each.', projects: ['urop'] }
        ] },
        { id: 'diagnosis', title: 'Model diagnosis', description: 'Finding where and why a trained model fails.', children: [
          { id: 'confusion', title: 'Confusion analysis', evidence: 'project', source: 'Traced the AM-SSB sink (72%) and WBFM → AM-DSB confusion (63.6%).', projects: ['urop'] },
          { id: 'snr', title: 'Per-SNR breakdown', evidence: 'project', source: 'Compared accuracy by class and signal-to-noise ratio.', projects: ['urop'] },
          { id: 'confidence', title: 'Confidence margins', evidence: 'project', source: 'Built margin diagnostics for the RadioML failure analysis.', scope: 'Margin diagnostics, not calibrated uncertainty estimates.', projects: ['urop'] },
          { id: 'pareto', title: 'Pareto frontier', evidence: 'project', source: 'Mapped the frontier between accuracy and estimated hardware cost.', scope: 'Hardware cost is an analytical estimate.', projects: ['urop'] },
          { id: 'rank-correlation', title: 'Rank correlation', evidence: 'project', source: 'Measured the trade-off along the frontier with Spearman ρ = −0.96.', projects: ['urop'] },
          { id: 'log-parsing', title: 'Run log parsing', evidence: 'project', source: 'Wrote scripts to parse training logs and check pruning consistency.', projects: ['urop'] }
        ] },
        { id: 'matrix-algebra', title: 'Matrix algebra', evidence: 'studied', source: 'Learned in a matrix algebra course.', sources: ['coursework'] }
      ]
    },
    {
      id: 'signals', title: 'Signals & communications', color: '#A0662A',
      description: 'Radio signal data and the input representations a model sees.',
      items: [
        { id: 'rf', title: 'RF signal classification', description: 'Modulation classification on RadioML IQ data.', children: [
          { id: 'iq', title: 'IQ modulation classification', evidence: 'project', source: 'Classified modulation types from RadioML IQ samples.', projects: ['urop'] },
          { id: 'bitplane', title: 'Bitplane IQ preprocessing', evidence: 'project', source: 'Unpacked 8-bit IQ into bitplanes ([B,2,128] → [B,16,128]) for LUT layers.', projects: ['urop'] },
          { id: 'ifreq', title: 'Instantaneous frequency', evidence: 'project', source: 'Added an instantaneous-frequency input and compared it with raw IQ.', projects: ['urop'] },
          { id: 'input-representation', title: 'Input representation comparison', evidence: 'project', source: 'Compared raw IQ, instantaneous frequency and two-branch inputs.', projects: ['urop'] }
        ] },
        { id: 'signals-systems', title: 'Signals and systems', evidence: 'studied', source: 'Learned in a signals and systems course.', sources: ['coursework'] },
        { id: 'communication-systems', title: 'Communication systems', evidence: 'studied', source: 'Learned in an introductory communications course.', sources: ['coursework'] }
      ]
    },
    {
      id: 'hardware', title: 'Hardware', color: '#0E7C86',
      description: 'RTL design and verification, an FPGA course lab, and IC study.',
      items: [
        { id: 'rtl', title: 'RTL design', description: 'Small digital designs written in Verilog.', children: [
          { id: 'verilog', title: 'Verilog HDL', evidence: 'project', source: 'Used for the systolic array, the LUT/MAC comparison and UROP1000 exercises.', projects: ['systolic', 'pipeline', 'foundation'] },
          { id: 'fsm', title: 'FSM design', evidence: 'project', source: 'A digital-lock FSM in UROP1000 and the systolic array controller.', projects: ['foundation', 'systolic'] },
          { id: 'systolic-array', title: 'Systolic array', evidence: 'project', source: 'Built a 4 × 4 array from processing elements.', scope: 'Simulation only; no timing closure or board measurement.', projects: ['systolic'] },
          { id: 'operand-skewing', title: 'Operand skewing', evidence: 'project', source: 'The input loader staggers operands to match the array timing.', projects: ['systolic'] },
          { id: 'lut-mac-datapath', title: 'LUT vs MAC datapath', evidence: 'project', source: 'Two inference paths under the same input and control.', scope: 'No general speed claim beyond these compact designs.', projects: ['pipeline'] },
          { id: 'valid-pipelines', title: 'Valid-signal pipelines', evidence: 'project', source: 'Latency follows out_valid; one extra register stage makes MAC one cycle later.', projects: ['pipeline'] },
          { id: 'clocked-arithmetic', title: 'Clocked arithmetic', evidence: 'project', source: 'A clocked adder exercise in UROP1000.', projects: ['foundation'] }
        ] },
        { id: 'verification', title: 'Simulation & verification', description: 'Checking RTL behavior cycle by cycle.', children: [
          { id: 'testbenches', title: 'Testbenches', evidence: 'project', source: 'Wrote testbenches for the systolic array, the LUT/MAC pipeline and UROP1000 exercises.', projects: ['systolic', 'pipeline', 'foundation'] },
          { id: 'icarus', title: 'Icarus Verilog', evidence: 'project', source: 'Simulated the RTL projects with iverilog and vvp.', projects: ['systolic', 'pipeline', 'foundation'] },
          { id: 'vcd', title: 'VCD waveforms', evidence: 'project', source: 'Testbenches dump VCD files for waveform inspection.', projects: ['systolic', 'foundation'] },
          { id: 'gtkwave', title: 'GTKWave', evidence: 'project', source: 'Inspected VCD waveforms in GTKWave.', projects: ['pipeline', 'foundation'] },
          { id: 'trace-export', title: 'Cycle trace export', evidence: 'project', source: 'The systolic testbench writes a per-cycle trace CSV.', projects: ['systolic'] },
          { id: 'event-latency', title: 'Event-based latency', evidence: 'project', source: 'Measured in_valid → out_valid latency across 18 simulations.', projects: ['pipeline'] },
          { id: 'trace-visualization', title: 'Trace visualization', evidence: 'project', source: 'Plotted the systolic trace with Python and Plotly.', projects: ['systolic'] }
        ] },
        { id: 'fpga-lab', title: 'FPGA lab', description: 'Hands-on FPGA work in a course lab.', children: [
          { id: 'vhdl', title: 'VHDL', evidence: 'lab', source: 'FPGA course lab: wrote an LED control circuit and its testbench in VHDL.', sources: ['coursework'] },
          { id: 'vivado', title: 'Vivado', evidence: 'lab', source: 'FPGA course lab: built and ran the design as a Vivado project.', sources: ['coursework'] },
          { id: 'fpga-implementation', title: 'Synthesis & implementation', evidence: 'lab', source: 'FPGA course lab: synthesized and placed-and-routed for an Artix-7 FPGA.', sources: ['coursework'] },
          { id: 'board-test', title: 'Bitstream & board test', evidence: 'lab', source: 'FPGA course lab: generated the bitstream and checked each lab on the board.', sources: ['coursework'] },
          { id: 'state-minimization', title: 'State minimization', evidence: 'lab', source: 'FPGA course mini project: minimized a state table and simulated the FSM.', sources: ['coursework'] }
        ] },
        { id: 'ic-circuits', title: 'IC & circuits', description: 'Studied in courses and in the UROP1000 report.', children: [
          { id: 'rtl-to-gds', title: 'RTL-to-GDS flow', evidence: 'studied', source: 'Studied in UROP1000; synthesis and place-and-route were planned as next steps.', projects: ['foundation'] },
          { id: 'tiny-tapeout', title: 'Tiny Tapeout', evidence: 'studied', source: 'The open-source tapeout route chosen in UROP1000.', projects: ['foundation'] },
          { id: 'logic-basics', title: 'Logic design basics', evidence: 'studied', source: 'Logic gates, Karnaugh maps and flip-flops, studied in UROP1000.', projects: ['foundation'] },
          { id: 'electronic-circuits', title: 'Electronic circuits', evidence: 'studied', source: 'Learned in an electronic circuits course.', sources: ['coursework'] },
          { id: 'ic-devices', title: 'IC devices', evidence: 'studied', source: 'Learned in an integrated circuit devices course.', sources: ['coursework'] },
          { id: 'electro-robot', title: 'Electro-robot design', evidence: 'studied', source: 'Course with a robot-car lab project.', sources: ['coursework'] }
        ] },
        { id: 'computer-organization', title: 'Computer organization', evidence: 'studied', source: 'Learned in a computer organization course.', sources: ['coursework'] },
        { id: 'troubleshooting', title: 'Verification & troubleshooting procedures', evidence: 'exercise', source: 'GE Aerospace job simulation: wrote verification and troubleshooting procedures for electrical distribution systems.', sources: ['ge'] }
      ]
    },
    {
      id: 'software', title: 'Software & data', color: '#8A5E9C',
      description: 'The Python stack behind the analysis, and a design-space decision tool.',
      items: [
        { id: 'python-stack', title: 'Python stack', description: 'Libraries used across the projects.', children: [
          { id: 'python', title: 'Python', evidence: 'project', source: 'UROP code, systolic trace plots and the design-space tool. At RLWRLD, read and ran the Python code of NVIDIA’s video-to-data pipeline.', projects: ['urop', 'systolic', 'tool'], sources: ['rlwrld'] },
          { id: 'numpy', title: 'NumPy', evidence: 'project', source: 'UROP analysis and the design-space tool.', projects: ['urop', 'tool'] },
          { id: 'pandas', title: 'pandas', evidence: 'project', source: 'UROP analysis and the design-space tool.', projects: ['urop', 'tool'] },
          { id: 'matplotlib', title: 'Matplotlib', evidence: 'project', source: 'UROP figures.', projects: ['urop'] },
          { id: 'seaborn', title: 'seaborn', evidence: 'project', source: 'UROP heatmaps.', projects: ['urop'] },
          { id: 'plotly', title: 'Plotly', evidence: 'project', source: 'Design-space tool charts and systolic trace plots.', projects: ['tool', 'systolic'] },
          { id: 'streamlit', title: 'Streamlit', evidence: 'project', source: 'Local interface of the tested Python engine; the public version is a browser dashboard.', projects: ['tool'] },
          { id: 'git', title: 'Git', evidence: 'project', source: 'Every project is published as a Git repository; used daily at the RLWRLD internship.', projects: ['urop', 'systolic', 'pipeline', 'tool'], sources: ['rlwrld'] },
          { id: 'linux', title: 'Linux', evidence: 'project', source: 'UROP training ran on the lab’s Linux GPU server; Linux was the daily environment at the RLWRLD internship.', projects: ['urop'], sources: ['rlwrld'] },
          { id: 'gpu-env', title: 'GPU environment setup', evidence: 'work', source: 'Set up the CUDA and PyTorch environment for NVIDIA’s video-to-data pipeline on a 16 GB GPU and resolved conflicts between dependency versions.', sources: ['rlwrld'] }
        ] },
        { id: 'design-space', title: 'Design-space analysis', description: 'Choosing among design candidates under constraints.', children: [
          { id: 'constraint-filtering', title: 'Constraint filtering', evidence: 'project', source: 'Rejects candidates that break stated limits and records why.', scope: 'Same results in the browser dashboard and the Python engine.', projects: ['tool'] },
          { id: 'pareto-dominance', title: 'Pareto dominance', evidence: 'project', source: 'Computes the Pareto frontier and dominance strength.', scope: 'Checked against the Python engine on the full benchmark set.', projects: ['tool'] },
          { id: 'weighted-scoring', title: 'Weighted scoring', evidence: 'project', source: 'Ranks candidates with normalized weighted scores.', scope: 'In the local Streamlit app only.', projects: ['tool'] },
          { id: 'weight-sweep', title: 'Weight sensitivity sweep', evidence: 'project', source: 'Shows how the recommendation changes as one weight moves.', scope: 'In the local Streamlit app only.', projects: ['tool'] },
          { id: 'js-dashboard', title: 'Browser dashboard (JavaScript)', evidence: 'project', source: 'Feasibility, Pareto fronts and CSV parsing run in the browser, with no server.', projects: ['tool'] },
          { id: 'benchmark-join', title: 'Benchmark data join', evidence: 'project', source: 'Joined HW-NAS-Bench device costs with NASLib accuracy for 15,625 cells.', projects: ['tool'] }
        ] },
        { id: 'cpp', title: 'C++', evidence: 'studied', source: 'Learned in a C++ programming course.', sources: ['coursework'] },
        { id: 'intro-cs', title: 'Intro to computer science', evidence: 'studied', source: 'Learned in an introductory computer science course.', sources: ['coursework'] },
        { id: 'ml-self-study', title: 'ML fundamentals', evidence: 'studied', source: 'Self-study through AI Engineering from Scratch, started November 2026.' }
      ]
    },
    {
      id: 'robotics', title: 'Robot learning data', color: '#B4536A',
      description: 'Human demonstration data for robot learning, from the RLWRLD internship.',
      items: [
        { id: 'human-data', title: 'Human demonstration data', description: 'Turning human hand data into robot training data, and sourcing it.', children: [
          { id: 'video-to-robot', title: 'Video-to-robot pipeline', evidence: 'work', source: 'Ran NVIDIA’s public video-to-data pipeline (depth, object tracking, hand and object pose) on our own videos, and traced its 1.5 to 2 times scale error to the focal-length estimate.', sources: ['rlwrld'] },
          { id: 'hand-retargeting', title: 'Hand retargeting', evidence: 'work', source: 'Broke down a teleoperation hand-retargeting pipeline stage by stage.', sources: ['rlwrld'] },
          { id: 'capture-spec', title: 'Capture specification', evidence: 'work', source: 'Wrote the capture specification, collection SOP and acceptance criteria for multi-view hand-object data from external vendors.', sources: ['rlwrld'] },
          { id: 'data-qa', title: 'Data QA pipeline', evidence: 'work', source: 'Designed staged quality checks for delivered capture data.', sources: ['rlwrld'] },
          { id: 'format-validator', title: 'Delivery format validator', evidence: 'work', source: 'Built a validator for the delivery file format.', sources: ['rlwrld'] },
          { id: 'vendor-evaluation', title: 'Vendor evaluation', evidence: 'work', source: 'Compared data vendors against common criteria and evaluated inbound offers.', sources: ['rlwrld'] }
        ] }
      ]
    }
  ]
};
