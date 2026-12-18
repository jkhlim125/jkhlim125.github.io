// Skill tree data: four areas, topics, and skills with their evidence.
// evidence: 'project' = used in a portfolio project, 'lab' = hands-on course lab, 'studied' = course or report study only.
window.PORTFOLIO_TOPICS = {
  projects: {
    lewm: { title: 'Quantizing a world model', href: 'project-lewm.html', description: 'Why the same 4-bit LeWM world model plans well with one calibration range and fails with another, traced to small negative values in one action-conditioning input and tested by removing and restoring them.' },
    driving: { title: 'Recovery data for driving', href: 'project-driving.html', description: 'Four ways of adding the same 10,000 frames to a camera-only driving model, compared on recovery after drifting in the DonkeySim simulator. Predictions and verdict rules were fixed before each test.' },
    urop: { title: 'LUT neural networks', href: 'project-lut.html', description: 'UROP1100: pruning and packing analysis for LUT-CNNs, a threshold-tie correction, and a RadioML port. Hardware costs are analytical estimates, not board measurements.' },
    systolic: { title: 'Systolic array SoC', href: 'project-systolic.html', description: 'A Verilog systolic array costed on three FPGAs and driven by a RISC-V CPU running an 8-bit MNIST network; DMA-fed, 15.3× optimized C in cycle-accurate simulation.' },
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
      id: 'ml', title: 'Machine learning', color: '#2b519c',
      description: 'LUT-based neural networks, imitation learning, model quantization, training and evaluation, and finding where a trained model fails.',
      items: [
        { id: 'lut-nn', title: 'LUT neural networks', description: 'Networks whose operators map onto FPGA lookup tables, studied in UROP1100.', children: [
          { id: 'lut-operator', title: 'LUT-based layers', evidence: 'project', source: 'Analyzed the inherited LUT-CNN training pipeline and adapted LUTConv1d to 1-D IQ input for the RadioML port.', scope: 'The framework existed before the project; this is analysis and extension, not a new framework.', projects: ['urop'] },
          { id: 'sensitivity-pruning', title: 'Pruning', evidence: 'project', source: 'Ran sensitivity pruning across sparsity settings, and fixed a threshold-tie bug so pruning met the exact target (682 → 691).', projects: ['urop'] },
          { id: 'bib', title: 'Regularization', evidence: 'project', source: 'Analyzed and ran the existing BIB regularizer across configurations.', projects: ['urop'] },
          { id: 'packing', title: 'LUT packing', evidence: 'project', source: 'Compared packing and similarity-based pairing settings against accuracy and estimated pin and slice reduction.', scope: 'Pin and slice figures are analytical estimates, not synthesis or board results.', projects: ['urop'] },
          { id: 'hardening', title: 'LUT hardening', evidence: 'project', source: 'Separated conv-LUT hardening from activation hardening in the RadioML port.', projects: ['urop'] }
        ] },
        { id: 'training', title: 'Training', description: 'Building, training and comparing models.', children: [
          { id: 'pytorch', title: 'PyTorch', evidence: 'project', source: 'Main framework for the UROP training and analysis code, the driving models and the LeWM quantization study. At RLWRLD, set up and debugged PyTorch builds for NVIDIA’s video-to-data pipeline.', projects: ['urop', 'driving', 'lewm'], sources: ['rlwrld'] },
          { id: 'cnn-1d', title: '1-D CNN', evidence: 'project', source: 'Built the RadioML baseline CNN (60.36%).', projects: ['urop'] },
          { id: 'cnn-2d', title: 'Image CNN', evidence: 'project', source: 'Trained PilotNet (five convolutional and four fully connected layers) to turn one 160 × 120 camera frame into a steering value.', projects: ['driving'] },
          { id: 'two-branch', title: 'Two-branch CNN', evidence: 'project', source: 'Built a two-branch RadioML variant (61.90%).', projects: ['urop'] },
          { id: 'ablation', title: 'Ablation studies', evidence: 'project', source: 'Compared pruning-first with a no-prune control under full hardening (40% vs 29%).', projects: ['urop'] },
          { id: 'sweeps', title: 'Experiment sweeps', evidence: 'project', source: 'UROP: ran 40 logged training runs across sparsity and packing settings, 38 with accuracy recorded, one seed each. Driving: trained each data method with five seeds.', projects: ['urop', 'driving'] },
          { id: 'log-parsing', title: 'Log parsing', evidence: 'project', source: 'Wrote scripts to parse training logs and check pruning consistency.', projects: ['urop'] }
        ] },
        { id: 'diagnosis', title: 'Model diagnosis', description: 'Finding where and why a trained model fails.', children: [
          { id: 'confusion', title: 'Error analysis', evidence: 'project', source: 'Traced the AM-SSB sink (72%) and WBFM → AM-DSB confusion (63.6%).', projects: ['urop'] },
          { id: 'snr', title: 'Per-SNR analysis', evidence: 'project', source: 'Compared accuracy by class and signal-to-noise ratio.', projects: ['urop'] },
          { id: 'confidence', title: 'Confidence margins', evidence: 'project', source: 'Built margin diagnostics for the RadioML failure analysis.', scope: 'Margin diagnostics, not calibrated uncertainty estimates.', projects: ['urop'] },
          { id: 'rank-correlation', title: 'Rank correlation', evidence: 'project', source: 'Measured the accuracy–cost trade-off along the frontier with Spearman ρ = −0.96.', projects: ['urop'] },
          { id: 'saliency', title: 'Saliency maps', evidence: 'project', source: 'Compared what each driving model responds to with VisualBackProp: all react to lane and road edges, but steer differently.', scope: 'Exploratory, after the verdicts.', projects: ['driving'] }
        ] },
        { id: 'rf', title: 'Signal classification', description: 'Modulation classification on RadioML IQ data.', children: [
          { id: 'iq', title: 'Modulation classification', evidence: 'project', source: 'Classified modulation types from RadioML IQ samples.', projects: ['urop'] },
          { id: 'bitplane', title: 'Bitplane encoding', evidence: 'project', source: 'Unpacked 8-bit IQ into bitplanes ([B,2,128] → [B,16,128]) for LUT layers.', projects: ['urop'] },
          { id: 'ifreq', title: 'Instantaneous frequency', evidence: 'project', source: 'Added an instantaneous-frequency input and compared it with raw IQ and two-branch inputs.', projects: ['urop'] }
        ] },
        { id: 'quantization', title: 'Model quantization', description: 'Rounding a trained model to fewer bits, and finding what the rounding breaks.', children: [
          { id: 'ptq', title: 'Post-training quantization', evidence: 'project', source: 'Fake-quantized a world model to 4 bits (W4A4) with static per-tensor ranges, part by part and whole.', scope: 'Simulated in floating point; no 4-bit kernels or speed measurement.', projects: ['lewm'] },
          { id: 'range-calibration', title: 'Range calibration', evidence: 'project', source: 'Compared min/max, percentile, MSE, per-channel and symmetric ranges. On 16 samples that all collapsed with min/max, percentile 99.9% and MSE ranges collapsed on none.', projects: ['lewm'] },
          { id: 'interventions', title: 'Causal interventions', evidence: 'project', source: 'Removed and restored the negative values of one tensor: success fell from 80.7% to 23.3% and rose from 26.0% to 74.0%.', projects: ['lewm'] },
          { id: 'world-model-planning', title: 'World-model planning', evidence: 'project', source: 'Evaluated LeWM with a CEM planner on PushT, TwoRoom and Reacher, 150 episodes per condition.', projects: ['lewm'] }
        ] },
        { id: 'imitation', title: 'Imitation learning', description: 'Learning to act from an expert, and the states the expert never visits.', children: [
          { id: 'behaviour-cloning', title: 'Behaviour cloning', evidence: 'project', source: 'Trained a camera-only model to copy a scripted expert. Its steering error on held-out frames was one sixth of always predicting zero, yet it came back from only 56% of lane-edge starts.', projects: ['driving'] },
          { id: 'pd-expert', title: 'PD control', evidence: 'project', source: 'The scripted expert: a PD controller on the distance from the centre line, which labels every saved frame.', projects: ['driving'] },
          { id: 'recovery-data', title: 'Recovery data', evidence: 'project', source: 'Compared four ways of adding 10,000 frames. Inside the practised range, recovery rose from 59.6% with more normal driving to 91–100% with off-centre data.', scope: 'One simulator and one scripted expert; no method helped on unseen tracks.', projects: ['driving'] },
          { id: 'dart', title: 'DART', evidence: 'project', source: 'Added noise to the expert’s steering during collection so the car wandered and the expert corrected. Recovered from 98.7% of starts outside the practised range.', projects: ['driving'] },
          { id: 'dagger', title: 'DAgger', evidence: 'project', source: 'Let the model drive while the expert labelled, in two rounds of 5,000 frames.', projects: ['driving'] },
          { id: 'closed-loop', title: 'Closed-loop evaluation', evidence: 'project', source: 'Scored models by letting them drive in the simulator. The models with the lowest held-out steering error recovered worst.', projects: ['driving'] },
          { id: 'robustness', title: 'Robustness tests', evidence: 'project', source: 'Tested starts outside the training range, steering pulses and bias while driving, and two unseen tracks.', projects: ['driving'] }
        ] },
        { id: 'matrix-algebra', title: 'Linear algebra', evidence: 'studied', source: 'Learned in coursework.', sources: ['coursework'] },
        { id: 'signals-systems', title: 'Signals & systems', evidence: 'studied', source: 'Learned in coursework.', sources: ['coursework'] },
        { id: 'communication-systems', title: 'Communication systems', evidence: 'studied', source: 'Learned in coursework.', sources: ['coursework'] },
        { id: 'ml-self-study', title: 'ML fundamentals', evidence: 'studied', source: 'Self-study through AI Engineering from Scratch, started November 2026.' }
      ]
    },
    {
      id: 'hardware', title: 'Hardware', color: '#007439',
      description: 'RTL design and verification, FPGA work in a course lab, and chip-flow study.',
      items: [
        { id: 'rtl', title: 'RTL design', description: 'Small digital designs written in Verilog.', children: [
          { id: 'verilog', title: 'Verilog', evidence: 'project', source: 'Used for the systolic array, the LUT/MAC comparison and UROP1000 exercises.', projects: ['systolic', 'pipeline', 'foundation'] },
          { id: 'systemverilog', title: 'SystemVerilog', evidence: 'project', source: 'The UROP1000 digital lock and its testbench use always_ff and logic.', projects: ['foundation'] },
          { id: 'fsm', title: 'FSM design', evidence: 'project', source: 'A digital-lock FSM in UROP1000 and the systolic array controller.', projects: ['foundation', 'systolic'] },
          { id: 'systolic-array', title: 'Systolic arrays', evidence: 'project', source: 'Built a parameterized array (N = 2 to 16), synthesized it on three FPGAs and used a 4 × 4 array as the accelerator of a RISC-V SoC.', scope: 'Simulation and place-and-route only; no board measurement.', projects: ['systolic'] },
          { id: 'operand-skewing', title: 'Operand skewing', evidence: 'project', source: 'The input loader staggers operands to match the array timing.', projects: ['systolic'] },
          { id: 'lut-mac-datapath', title: 'Datapath design', evidence: 'project', source: 'LUT and MAC inference paths under the same input and control, and a clocked adder in UROP1000.', scope: 'No general speed claim beyond these compact designs.', projects: ['pipeline', 'foundation'] },
          { id: 'shift-registers', title: 'Shift registers', evidence: 'project', source: 'UROP1000: a 4-bit pattern generator that shifts its pattern each clock and flags a match, with a testbench.', projects: ['foundation'] },
          { id: 'control-logic', title: 'Sensor-driven control', evidence: 'project', source: 'UROP1000: an LED controller that picks a brightness level from two light-sensor inputs through a feedback counter, with a testbench.', projects: ['foundation'] },
          { id: 'valid-pipelines', title: 'Pipelining', evidence: 'project', source: 'Latency follows out_valid; one extra register stage makes MAC one cycle later.', projects: ['pipeline'] }
        ] },
        { id: 'verification', title: 'Verification', description: 'Checking RTL behavior cycle by cycle.', children: [
          { id: 'testbenches', title: 'Testbenches', evidence: 'project', source: 'Wrote testbenches for the systolic array, the LUT/MAC pipeline and UROP1000 exercises.', projects: ['systolic', 'pipeline', 'foundation'] },
          { id: 'icarus', title: 'Icarus Verilog', evidence: 'project', source: 'Simulated the RTL projects with iverilog and vvp.', projects: ['systolic', 'pipeline', 'foundation'] },
          { id: 'vcd', title: 'VCD waveforms', evidence: 'project', source: 'Testbenches dump VCD files for waveform inspection.', projects: ['systolic', 'foundation'] },
          { id: 'gtkwave', title: 'GTKWave', evidence: 'project', source: 'Inspected VCD waveforms in GTKWave.', projects: ['pipeline', 'foundation'] },
          { id: 'trace-export', title: 'Cycle traces', evidence: 'project', source: 'The systolic testbenches write per-cycle traces of the array and of every accelerator start in the SoC.', projects: ['systolic'] },
          { id: 'trace-visualization', title: 'Trace visualization', evidence: 'project', source: 'Turned the systolic traces into a wavefront video and a CPU-fed vs DMA video with Python and Matplotlib.', projects: ['systolic'] },
          { id: 'event-latency', title: 'Latency measurement', evidence: 'project', source: 'Measured in_valid → out_valid latency across 18 simulations.', projects: ['pipeline'] }
        ] },
        { id: 'fpga-lab', title: 'FPGA', description: 'Hands-on FPGA work in a course lab.', children: [
          { id: 'vhdl', title: 'VHDL', evidence: 'lab', source: 'Course lab: wrote an LED control circuit and its testbench in VHDL.', sources: ['coursework'] },
          { id: 'vivado', title: 'Vivado', evidence: 'lab', source: 'Course lab: built and ran the design as a Vivado project.', sources: ['coursework'] },
          { id: 'fpga-implementation', title: 'Synthesis & implementation', evidence: 'lab', source: 'Course lab: synthesized and placed-and-routed for an Artix-7 FPGA.', sources: ['coursework'] },
          { id: 'board-test', title: 'Board bring-up', evidence: 'lab', source: 'Course lab: generated the bitstream and checked each lab on the board.', sources: ['coursework'] },
          { id: 'state-minimization', title: 'State minimization', evidence: 'lab', source: 'Course mini project: minimized a state table and simulated the FSM.', sources: ['coursework'] }
        ] },
        { id: 'ic-circuits', title: 'Chip flow', description: 'How a design becomes a chip, studied in the UROP1000 report.', children: [
          { id: 'rtl-to-gds', title: 'RTL-to-GDS flow', evidence: 'studied', source: 'Studied in UROP1000; synthesis and place-and-route were planned as next steps.', projects: ['foundation'] },
          { id: 'tiny-tapeout', title: 'Tiny Tapeout', evidence: 'studied', source: 'The open-source tapeout route chosen in UROP1000.', projects: ['foundation'] }
        ] },
        { id: 'logic-basics', title: 'Logic design', evidence: 'studied', source: 'Logic gates, Karnaugh maps and flip-flops, studied in UROP1000.', projects: ['foundation'] },
        { id: 'low-power', title: 'Low-power design', evidence: 'studied', source: 'UROP1000 report: proposed DVFS, clock and power gating, and duty cycling for a smart-home energy manager, and drafted a DVFS level selector in Verilog.', scope: 'The DVFS draft was not simulated.', projects: ['foundation'] },
        { id: 'electronic-circuits', title: 'Electronic circuits', evidence: 'studied', source: 'Learned in coursework.', sources: ['coursework'] },
        { id: 'ic-devices', title: 'Semiconductor devices', evidence: 'studied', source: 'Learned in coursework.', sources: ['coursework'] },
        { id: 'computer-organization', title: 'Computer organization', evidence: 'studied', source: 'Learned in coursework.', sources: ['coursework'] }
      ]
    },
    {
      id: 'software', title: 'Software', color: '#a83825',
      description: 'The Python stack behind the analysis, the tools and environments around it, and data pipelines.',
      items: [
        { id: 'python-stack', title: 'Python & data', description: 'Python and the libraries used across the projects.', children: [
          { id: 'python', title: 'Python', evidence: 'project', source: 'UROP code, the systolic SoC’s integer model and checks, the design-space tool, the driving experiments and the LeWM quantization study. At RLWRLD, read and ran the Python code of NVIDIA’s video-to-data pipeline.', projects: ['urop', 'systolic', 'tool', 'driving', 'lewm'], sources: ['rlwrld'] },
          { id: 'numpy', title: 'NumPy', evidence: 'project', source: 'UROP analysis, the design-space tool and the driving experiments.', projects: ['urop', 'tool', 'driving'] },
          { id: 'pandas', title: 'pandas', evidence: 'project', source: 'UROP analysis and the design-space tool.', projects: ['urop', 'tool'] },
          { id: 'matplotlib', title: 'Matplotlib', evidence: 'project', source: 'UROP figures, driving result figures and the systolic videos.', projects: ['urop', 'driving', 'systolic'] },
          { id: 'seaborn', title: 'seaborn', evidence: 'project', source: 'UROP heatmaps.', projects: ['urop'] }
        ] },
        { id: 'apps', title: 'Apps & dashboards', description: 'Interfaces for exploring results.', children: [
          { id: 'plotly', title: 'Plotly', evidence: 'project', source: 'Design-space tool charts.', projects: ['tool'] },
          { id: 'streamlit', title: 'Streamlit', evidence: 'project', source: 'Local interface of the tested Python engine; the public version is a browser dashboard.', projects: ['tool'] },
          { id: 'js-dashboard', title: 'JavaScript', evidence: 'project', source: 'The public dashboard runs feasibility checks, Pareto fronts and CSV parsing in the browser, with no server.', projects: ['tool'] },
          { id: 'ffmpeg', title: 'FFmpeg', evidence: 'project', source: 'Rendered driving episodes into side-by-side videos with the model and expert steering overlaid.', projects: ['driving'] }
        ] },
        { id: 'simulation', title: 'Simulation', description: 'Running experiments inside a simulator.', children: [
          { id: 'gymnasium', title: 'Gymnasium', evidence: 'project', source: 'Drove DonkeySim through gym-donkeycar; computed the distance from the centre line from the track map, because the simulator’s value is wrong after the car is placed.', projects: ['driving'] },
          { id: 'sim-collection', title: 'Simulator data collection', evidence: 'project', source: 'Collected camera frames with the expert’s steering automatically, with no human driving.', projects: ['driving'] }
        ] },
        { id: 'dev-env', title: 'Dev environment', description: 'Where the code runs and how it is kept.', children: [
          { id: 'git', title: 'Git', evidence: 'project', source: 'Every project is published as a Git repository; used daily at the RLWRLD internship.', projects: ['urop', 'systolic', 'pipeline', 'tool', 'driving'], sources: ['rlwrld'] },
          { id: 'linux', title: 'Linux', evidence: 'project', source: 'UROP training ran on the lab’s Linux GPU server; Linux was the daily environment at the RLWRLD internship.', projects: ['urop'], sources: ['rlwrld'] },
          { id: 'gpu-env', title: 'GPU environment setup', evidence: 'work', source: 'Set up the CUDA and PyTorch environment for NVIDIA’s video-to-data pipeline on a 16 GB GPU and resolved conflicts between dependency versions.', sources: ['rlwrld'] },
          { id: 'shell', title: 'Shell scripting', evidence: 'project', source: 'Bash queues that ran the driving collection, training and evaluation unattended, up to about 30 hours per queue, one simulator at a time.', projects: ['driving'] },
          { id: 'pytest', title: 'pytest', evidence: 'project', source: '44 tests for the design-space engine, covering missing values, ties and empty results.', projects: ['tool'] },
          { id: 'ci', title: 'GitHub Actions', evidence: 'project', source: 'Runs the design-space tool’s tests on every push.', projects: ['tool'] }
        ] },
        { id: 'human-data', title: 'Data pipelines', description: 'Getting data into a usable, checked form.', children: [
          { id: 'video-to-robot', title: 'Video-to-robot pipeline', evidence: 'work', source: 'Ran NVIDIA’s public video-to-data pipeline (depth, object tracking, hand and object pose) on our own videos, and traced its 1.5 to 2 times scale error to the focal-length estimate.', sources: ['rlwrld'] },
          { id: 'hand-retargeting', title: 'Hand retargeting', evidence: 'work', source: 'Broke down a teleoperation hand-retargeting pipeline stage by stage.', sources: ['rlwrld'] },
          { id: 'data-qa', title: 'Data QA', evidence: 'work', source: 'Designed staged quality checks for delivered capture data.', sources: ['rlwrld'] },
          { id: 'format-validator', title: 'Format validation', evidence: 'work', source: 'Built a validator for the delivery file format.', sources: ['rlwrld'] },
          { id: 'benchmark-join', title: 'Dataset joining', evidence: 'project', source: 'Joined HW-NAS-Bench device costs with NASLib accuracy for 15,625 cells.', projects: ['tool'] }
        ] },
        { id: 'cpp', title: 'C++', evidence: 'studied', source: 'Learned in coursework.', sources: ['coursework'] },
        { id: 'intro-cs', title: 'Programming fundamentals', evidence: 'studied', source: 'Learned in coursework.', sources: ['coursework'] }
      ]
    },
    {
      id: 'systems', title: 'Systems', color: '#0c0d12',
      description: 'Specifying what is needed, judging options against it, designing fair tests, and checking that it works.',
      items: [
        { id: 'design-space', title: 'Trade-off analysis', description: 'Choosing among candidates under constraints.', children: [
          { id: 'constraint-filtering', title: 'Constraint filtering', evidence: 'project', source: 'Rejects candidates that break stated limits and records why.', scope: 'Same results in the browser dashboard and the Python engine.', projects: ['tool'] },
          { id: 'pareto', title: 'Pareto analysis', evidence: 'project', source: 'Design-space tool: computes the Pareto frontier and dominance strength. UROP: mapped the frontier between accuracy and estimated hardware cost.', scope: 'UROP hardware cost is an analytical estimate.', projects: ['tool', 'urop'] },
          { id: 'weighted-scoring', title: 'Weighted scoring', evidence: 'project', source: 'Ranks candidates with normalized weighted scores.', scope: 'In the local Streamlit app only.', projects: ['tool'] },
          { id: 'weight-sweep', title: 'Sensitivity analysis', evidence: 'project', source: 'Shows how the recommendation changes as one weight moves.', scope: 'In the local Streamlit app only.', projects: ['tool'] }
        ] },
        { id: 'experiment-design', title: 'Experiment design', description: 'Deciding how a result will be judged before seeing it.', children: [
          { id: 'preregistration', title: 'Pre-registration', evidence: 'project', source: 'Committed predictions and verdict rules (correct, wrong or no verdict) before each driving test; wrote predictions and pass criteria before the main LeWM runs.', projects: ['driving', 'lewm'] },
          { id: 'blocked-eval', title: 'Blocked evaluation', evidence: 'project', source: 'The simulator background changes on every launch, so each block runs all models on the same starts in one launch.', projects: ['driving'] },
          { id: 'power-analysis', title: 'Power analysis', evidence: 'project', source: 'Set the number of blocks from pilot variance; stopped a first pilot that could not detect the planned difference.', projects: ['driving'] },
          { id: 'bootstrap', title: 'Bootstrap intervals', evidence: 'project', source: 'Paired bootstrap over blocks, with Bonferroni-corrected intervals for the comparisons.', projects: ['driving'] }
        ] },
        { id: 'specs', title: 'Specs & sourcing', description: 'Writing down what is needed and comparing who can supply it.', children: [
          { id: 'capture-spec', title: 'Requirements specification', evidence: 'work', source: 'Wrote the capture specification, collection SOP and acceptance criteria for multi-view hand-object data from external vendors.', sources: ['rlwrld'] },
          { id: 'vendor-evaluation', title: 'Vendor evaluation', evidence: 'work', source: 'Compared data vendors against common criteria and evaluated inbound offers.', sources: ['rlwrld'] }
        ] },
        { id: 'troubleshooting', title: 'Test procedures', evidence: 'exercise', source: 'GE Aerospace job simulation: wrote verification and troubleshooting procedures for electrical distribution systems.', sources: ['ge'] }
      ]
    }
  ]
};
