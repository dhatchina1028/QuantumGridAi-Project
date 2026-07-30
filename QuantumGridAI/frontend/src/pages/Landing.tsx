import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Zap, TrendingUp, Shield, Cpu, ArrowRight, BarChart3, Leaf, DollarSign, Brain, Sparkles, ChevronDown, PlayCircle, AlertTriangle } from 'lucide-react'

function AnimatedGrid() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      <div className="absolute inset-0 bg-[linear-gradient(rgba(0,191,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(0,191,255,0.03)_1px,transparent_1px)] bg-[size:60px_60px] [mask-image:radial-gradient(ellipse_80%_50%_at_50%_0%,#000_70%,transparent_110%)]" />
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full bg-primary-500/10 blur-[100px] animate-pulse-glow" />
      <div className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] rounded-full bg-secondary-500/10 blur-[100px] animate-pulse-glow" style={{ animationDelay: '1s' }} />
    </div>
  )
}

function FloatingParticles() {
  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden">
      {Array.from({ length: 20 }).map((_, i) => (
        <motion.div
          key={i}
          className="absolute w-1 h-1 rounded-full"
          style={{
            background: i % 3 === 0 ? '#00bfff' : i % 3 === 1 ? '#7c3aed' : '#00ff00',
            left: `${Math.random() * 100}%`,
            top: `${Math.random() * 100}%`,
          }}
          animate={{
            y: [0, -30, 0],
            opacity: [0.2, 0.8, 0.2],
          }}
          transition={{
            duration: 3 + Math.random() * 4,
            repeat: Infinity,
            delay: Math.random() * 5,
          }}
        />
      ))}
    </div>
  )
}

function StatItem({ value, label, icon: Icon, delay }: { value: string; label: string; icon: any; delay: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay, duration: 0.5 }}
      className="glass-card p-6 text-center group hover:border-primary-500/30"
    >
      <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary-500/20 to-secondary-500/20 flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
        <Icon className="text-primary-500" size={24} />
      </div>
      <div className="text-3xl lg:text-4xl font-bold gradient-text mb-2">{value}</div>
      <div className="text-sm theme-text-secondary">{label}</div>
    </motion.div>
  )
}

function FeatureCard({ icon: Icon, title, description, delay }: { icon: any; title: string; description: string; delay: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay, duration: 0.5 }}
      className="glass-card p-8 group hover:border-primary-500/30 hover:shadow-[0_0_40px_rgba(0,191,255,0.05)]"
    >
      <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary-500/20 to-secondary-500/20 flex items-center justify-center mb-5 group-hover:scale-110 transition-transform duration-300">
        <Icon className="text-primary-500" size={28} />
      </div>
      <h3 className="text-xl font-semibold theme-text-primary mb-3">{title}</h3>
      <p className="theme-text-secondary leading-relaxed">{description}</p>
    </motion.div>
  )
}

function SectionTitle({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <div className="text-center mb-16">
      <motion.h2
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="text-3xl lg:text-5xl font-bold mb-4"
      >
        <span className="gradient-text">{title}</span>
      </motion.h2>
      <motion.p
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ delay: 0.1 }}
        className="theme-text-secondary text-lg max-w-2xl mx-auto"
      >
        {subtitle}
      </motion.p>
    </div>
  )
}

function HowItWorksStep({ number, title, description }: { number: string; title: string; description: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true }}
      className="flex gap-6 items-start group"
    >
      <div className="relative flex-shrink-0">
        <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary-500 to-secondary-500 flex items-center justify-center text-2xl font-bold theme-text-primary">
          {number}
        </div>
        <div className="absolute top-14 left-1/2 -translate-x-1/2 w-px h-12 bg-gradient-to-b from-primary-500/50 to-transparent" />
      </div>
      <div className="pt-3">
        <h4 className="text-lg font-semibold theme-text-primary mb-2">{title}</h4>
        <p className="theme-text-secondary">{description}</p>
      </div>
    </motion.div>
  )
}

export default function Landing() {
  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
        <AnimatedGrid />
        <FloatingParticles />
        
        <div className="relative z-10 max-w-6xl mx-auto px-4 text-center pt-20">
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="mb-6"
          >
            <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary-500/10 border border-primary-500/20 text-primary-500 text-sm font-medium">
              <Sparkles size={14} />
              Quantum AI-Powered Energy Optimization
            </span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.1 }}
            className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl xl:text-8xl font-bold leading-[1.1] mb-6"
          >
            <span className="gradient-text">Quantum AI</span>
            <br />
            <span className="theme-text-primary">Based Electricity</span>
            <br />
            <span className="gradient-text-green">Demand Forecasting</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="text-lg lg:text-xl theme-text-secondary max-w-3xl mx-auto mb-10 leading-relaxed"
          >
            Predict electricity demand with quantum-inspired AI, detect wastage in real-time,
            optimize energy consumption, and save up to 40% on electricity bills.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <Link to="/dashboard" className="btn-primary text-lg !px-8 !py-4 flex items-center gap-2 group">
              Explore Dashboard
              <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
            </Link>
            <Link to="/simulation" className="btn-secondary text-lg !px-8 !py-4 flex items-center gap-2">
              <PlayCircle size={20} />
              Run Simulation
            </Link>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1 }}
            className="absolute bottom-8 left-1/2 -translate-x-1/2"
          >
            <ChevronDown size={24} className="theme-text-secondary animate-bounce" />
          </motion.div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-20 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
            <StatItem value="98.5%" label="Prediction Accuracy" icon={Brain} delay={0} />
            <StatItem value="40%" label="Estimated Savings" icon={DollarSign} delay={0.1} />
            <StatItem value="95%" label="Energy Efficiency" icon={Zap} delay={0.2} />
            <StatItem value="2.5x" label="Quantum Optimization" icon={Cpu} delay={0.3} />
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-4" id="features">
        <div className="max-w-6xl mx-auto">
          <SectionTitle title="Intelligent Energy Management" subtitle="Harness the power of Quantum AI to transform how you manage and consume electricity." />

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            <FeatureCard
              icon={TrendingUp}
              title="AI Demand Forecasting"
              description="Advanced LSTM neural networks predict electricity demand with 98.5% accuracy, helping you plan ahead and reduce costs."
              delay={0}
            />
            <FeatureCard
              icon={AlertTriangle}
              title="Wastage Detection"
              description="Real-time anomaly detection identifies abnormal electricity usage patterns and pinpoints energy-wasting appliances."
              delay={0.1}
            />
            <FeatureCard
              icon={Shield}
              title="Quantum Optimization"
              description="Quantum-inspired feature selection reduces training time by 60% while improving model accuracy and performance."
              delay={0.2}
            />
            <FeatureCard
              icon={BarChart3}
              title="Historical Analytics"
              description="Compare consumption across days, weeks, months, and years with interactive charts and heat maps."
              delay={0.3}
            />
            <FeatureCard
              icon={DollarSign}
              title="Smart Bill Estimation"
              description="Predict future electricity bills with dynamic tariff calculations, tax estimates, and PDF report generation."
              delay={0.4}
            />
            <FeatureCard
              icon={Leaf}
              title="Carbon Reduction"
              description="Track your carbon footprint reduction and contribute to a sustainable future with AI-driven recommendations."
              delay={0.5}
            />
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 px-4">
        <div className="max-w-6xl mx-auto">
          <SectionTitle title="How It Works" subtitle="From data collection to actionable insights in four simple steps." />

          <div className="max-w-2xl mx-auto space-y-8">
            <HowItWorksStep
              number="01"
              title="Data Collection"
              description="Collect real-time electricity consumption data, weather patterns, solar generation, and EV charging metrics."
            />
            <HowItWorksStep
              number="02"
              title="Quantum AI Analysis"
              description="Quantum-inspired algorithms select the most relevant features while LSTM networks learn complex demand patterns."
            />
            <HowItWorksStep
              number="03"
              title="Prediction & Detection"
              description="Generate accurate demand forecasts and detect anomalies in electricity usage across your infrastructure."
            />
            <HowItWorksStep
              number="04"
              title="Optimization & Savings"
              description="Receive actionable recommendations, optimize consumption, and track your savings in real-time."
            />
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4">
        <div className="max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="gradient-border p-8 lg:p-12 text-center"
          >
            <div className="bg-dark-500 rounded-[14px] p-8 lg:p-12">
              <h2 className="text-3xl lg:text-5xl font-bold theme-text-primary mb-4">
                Ready to Transform Your{" "}
                <span className="gradient-text">Energy Management</span>?
              </h2>
              <p className="theme-text-secondary text-lg mb-8 max-w-2xl mx-auto">
                Join the future of smart energy optimization. Predict, detect, optimize, and save
                with QuantumGrid AI.
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                <Link to="/dashboard" className="btn-primary text-lg !px-10 !py-4">
                  Get Started Free
                </Link>
                <Link to="/about" className="btn-secondary text-lg !px-10 !py-4">
                  Learn More
                </Link>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t theme-border py-8 px-4">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Zap className="text-primary-500" size={20} />
            <span className="text-sm font-bold">
              <span className="gradient-text">Quantum</span>
              <span className="theme-text-primary">Grid</span>
              <span className="text-primary-500">AI</span>
            </span>
          </div>
          <p className="theme-text-secondary text-sm">Predict. Detect. Optimize. Save.</p>
          <div className="flex gap-6">
            <Link to="/about" className="theme-text-secondary hover:text-primary-500 text-sm transition-colors">About</Link>
            <Link to="/quantum" className="theme-text-secondary hover:text-primary-500 text-sm transition-colors">Technology</Link>
          </div>
        </div>
      </footer>
    </div>
  )
}
