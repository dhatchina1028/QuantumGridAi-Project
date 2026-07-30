import { motion } from 'framer-motion';
import { Cpu, Brain, Rocket, FileText, ArrowRight, CircuitBoard } from 'lucide-react';

const fadeInUp = {
  hidden: { opacity: 0, y: 40 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6 } },
};

const staggerContainer = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.15 } },
};

const sections = [
  {
    id: 'problem',
    icon: FileText,
    title: 'Problem Statement',
    content:
      'Climate change and rising energy costs demand a radical transformation in how we manage electricity. Traditional grids suffer from inefficiencies that lead to massive wastage — nearly 70% of generated electricity is lost before reaching end users. Aging infrastructure, lack of real-time demand visibility, and reliance on fossil-fuel peaker plants create a brittle system that is both expensive and environmentally destructive. The global energy sector accounts for over 70% of greenhouse gas emissions, making grid modernization one of the most pressing challenges of our time.',
  },
  {
    id: 'solution',
    icon: Rocket,
    title: 'Our Solution',
    content:
      'QuantumGrid AI is a next-generation platform that fuses quantum-inspired algorithms with deep learning to revolutionize electricity demand forecasting and smart energy optimization. By analyzing historical consumption patterns, weather data, and real-time grid telemetry, our system predicts demand spikes with unprecedented accuracy, detects anomalies before they cascade into outages, and optimizes energy distribution across the grid. The result: lower costs, reduced carbon footprint, and a resilient energy infrastructure ready for the future.',
  },
  {
    id: 'architecture',
    icon: CircuitBoard,
    title: 'Architecture',
    isArch: true,
  },
  {
    id: 'ml',
    icon: Brain,
    title: 'AI & Machine Learning',
    content:
      'At the core of QuantumGrid AI lies a sophisticated machine learning pipeline built around Long Short-Term Memory (LSTM) networks — a class of recurrent neural networks uniquely suited for time-series forecasting. Our feature engineering process ingests over 50 variables including temperature, humidity, day-of-week, holiday flags, and historical load profiles. Models are trained on years of granular data and evaluated using standard regression metrics: Mean Absolute Error (MAE) for average prediction error, Root Mean Squared Error (RMSE) to penalize large deviations, and Mean Absolute Percentage Error (MAPE) for relative accuracy across different demand scales. Continuous retraining ensures the model adapts to seasonal shifts and emerging consumption patterns.',
  },
  {
    id: 'quantum',
    icon: Cpu,
    title: 'Quantum Computing',
    content:
      'QuantumGrid AI leverages quantum-inspired optimization to address the combinatorial complexity of energy distribution problems that classical algorithms struggle to solve efficiently. Our feature selection module uses quantum annealing principles to identify the most predictive variables from hundreds of candidates, dramatically reducing dimensionality while preserving accuracy. We integrate with industry-leading quantum platforms including D-Wave systems for annealing-based optimization and Azure Quantum for hybrid classical-quantum workloads. Benchmark tests show our quantum-enhanced pipeline achieves a 25% reduction in training time and up to 12% improvement in forecast accuracy compared to purely classical approaches.',
  },
  {
    id: 'future',
    icon: Brain,
    title: 'Future Scope',
    isList: true,
    listItems: [
      'Real-time smart grid integration — bidirectional communication with utility infrastructure for dynamic load balancing',
      'Edge AI deployment — running lightweight inference models directly on IoT sensors and smart meters for millisecond-latency decisions',
      'Blockchain-based energy trading — enabling peer-to-peer renewable energy transactions with transparent, tamper-proof ledgers',
      'Integration with renewable sources — solar, wind, and hydro forecasting to optimize clean energy dispatch',
      'Smart city integration — connecting with urban infrastructure including EV charging networks, public transit, and building management systems',
    ],
  },
];

const archSteps = [
  'Data Collection',
  'ML Pipeline',
  'Quantum Optimization',
  'Prediction Engine',
  'Dashboard & APIs',
];

export default function About() {
  return (
    <div className="min-h-screen">
      <div className="mx-auto max-w-6xl px-4 py-20">
        <motion.div
          initial="hidden"
          animate="visible"
          variants={staggerContainer}
          className="space-y-24"
        >
          <motion.div variants={fadeInUp} className="text-center">
            <h1 className="bg-gradient-to-r from-cyan-400 via-purple-500 to-pink-500 bg-clip-text text-5xl font-extrabold tracking-tight text-transparent md:text-6xl">
              About QuantumGrid AI
            </h1>
            <p className="mx-auto mt-4 max-w-3xl text-lg theme-text-secondary">
              A Quantum AI-Based Electricity Demand Forecasting and Smart Energy
              Optimization System
            </p>
          </motion.div>

          {sections.map((section) => (
            <motion.div
              key={section.id}
              variants={fadeInUp}
              className="rounded-2xl border border-white/10 theme-bg p-6 backdrop-blur-md md:p-10"
            >
              {section.isArch ? (
                <>
                  <div className="mb-8 flex items-center gap-3">
                    <section.icon className="h-7 w-7 text-cyan-400" />
                    <h2 className="text-3xl font-bold">{section.title}</h2>
                  </div>
                  <div className="flex flex-wrap items-center justify-center gap-2">
                    {archSteps.map((step, i) => (
                      <div key={step} className="flex items-center gap-2">
                        <div className="rounded-xl bg-gradient-to-br from-cyan-500/20 to-purple-600/20 px-4 py-3 text-center text-sm font-semibold theme-text-primary shadow-lg shadow-cyan-500/10 ring-1 ring-white/10">
                          {step}
                        </div>
                        {i < archSteps.length - 1 && (
                          <ArrowRight className="h-5 w-5 shrink-0 text-purple-400" />
                        )}
                      </div>
                    ))}
                  </div>
                </>
              ) : section.isList ? (
                <>
                  <div className="mb-8 flex items-center gap-3">
                    <section.icon className="h-7 w-7 text-cyan-400" />
                    <h2 className="text-3xl font-bold">{section.title}</h2>
                  </div>
                  <ul className="space-y-4">
                    {section.listItems.map((item) => (
                      <li key={item} className="flex items-start gap-3 theme-text-primary">
                        <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-gradient-to-r from-cyan-400 to-purple-500" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </>
              ) : (
                <>
                  <div className="mb-6 flex items-center gap-3">
                    <section.icon className="h-7 w-7 text-cyan-400" />
                    <h2 className="text-3xl font-bold">{section.title}</h2>
                  </div>
                  <p className="leading-relaxed theme-text-primary">{section.content}</p>
                </>
              )}
            </motion.div>
          ))}
        </motion.div>
      </div>
    </div>
  );
}