"use client";

import { motion } from "framer-motion";
import { Shield, BarChart3, FileCheck } from "lucide-react";

const DASHBOARD_MOCKUP_URL = "/dashboard-mockup-CNGwgRBRNgQ47oQ8dGsvnM.webp";
const GRADIENT_BG_URL = "/gradient-bg-bc3mUQWAq9mMmNXu8iVG2Y.webp";

export default function BrandPanel() {
  return (
    <div className="relative hidden lg:flex flex-col overflow-hidden bg-[#080E1F]">
      {/* Background gradient image */}
      <div
        className="absolute inset-0 opacity-70"
        style={{
          backgroundImage: `url(${GRADIENT_BG_URL})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      />

      {/* Animated gradient orbs */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div
          className="absolute w-125 h-125 rounded-full"
          style={{
            top: "-10%",
            right: "-5%",
            background: "radial-gradient(circle, rgba(37,99,235,0.18) 0%, transparent 65%)",
            animation: "float-orb-1 25s ease-in-out infinite",
          }}
        />
        <div
          className="absolute w-100 h-100 rounded-full"
          style={{
            bottom: "-5%",
            left: "-8%",
            background: "radial-gradient(circle, rgba(59,130,246,0.14) 0%, transparent 65%)",
            animation: "float-orb-2 30s ease-in-out infinite",
          }}
        />
        <div
          className="absolute w-62.5 h-62.5 rounded-full"
          style={{
            top: "45%",
            left: "35%",
            background: "radial-gradient(circle, rgba(96,165,250,0.08) 0%, transparent 65%)",
            animation: "float-orb-3 20s ease-in-out infinite",
          }}
        />
      </div>

      {/* Dot grid overlay */}
      <div
        className="absolute inset-0 opacity-[0.06]"
        style={{
          backgroundImage: "radial-gradient(circle, rgba(255,255,255,0.9) 0.8px, transparent 0.8px)",
          backgroundSize: "28px 28px",
        }}
      />

      {/* Content */}
      <div className="relative z-10 flex flex-col h-full p-10 xl:p-12">
        {/* Top: Brand */}
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
        >
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2.5 bg-white/[0.07] backdrop-blur-md border border-white/8 flex items-center justify-center">
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 2L2 7L12 12L22 7L12 2Z" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M2 17L12 22L22 17" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M2 12L12 17L22 12" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
            <span className="text-white/80 text-3.5 font-semibold tracking-[-0.01em]">
              Domani Accountability
            </span>
          </div>
        </motion.div>

        {/* Center: Dashboard mockup with perspective */}
        <div className="flex-1 flex items-center justify-center py-6">
          <motion.div
            initial={{ opacity: 0, y: 30, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="relative w-full max-w-135"
            style={{ perspective: "1200px" }}
          >
            {/* Glow behind mockup */}
            <div className="absolute -inset-10 bg-[#2563EB]/6 rounded-[32px] blur-[60px]" />
            
            {/* Mockup container with slight 3D tilt */}
            <div
              className="relative rounded-xl overflow-hidden border border-white/[0.07] shadow-[0_32px_80px_rgba(0,0,0,0.55),0_0_0_1px_rgba(255,255,255,0.04)]"
              style={{
                transform: "rotateY(-2deg) rotateX(1deg)",
                transformStyle: "preserve-3d",
              }}
            >
              {/* Browser chrome bar */}
              <div className="bg-[#151B2E]/90 backdrop-blur-md px-4 py-2.5 flex items-center gap-2 border-b border-white/5">
                <div className="flex gap-1.5">
                  <div className="w-2.5 h-2.5 rounded-full bg-[#FF5F57]/70" />
                  <div className="w-2.5 h-2.5 rounded-full bg-[#FEBC2E]/70" />
                  <div className="w-2.5 h-2.5 rounded-full bg-[#28C840]/70" />
                </div>
                <div className="flex-1 mx-6">
                  <div className="bg-white/5 rounded-md px-3 py-1.25 text-2.5 text-white/25 font-mono text-center tracking-wide">
                    app.domani.com/dashboard
                  </div>
                </div>
                <div className="flex gap-2">
                  <div className="w-4 h-4 rounded bg-white/4" />
                  <div className="w-4 h-4 rounded bg-white/4" />
                </div>
              </div>
              
              {/* Dashboard image */}
              <img
                src={DASHBOARD_MOCKUP_URL}
                alt="Preview do dashboard de reconciliação"
                className="w-full h-auto block"
                loading="eager"
              />
            </div>
          </motion.div>
        </div>

        {/* Bottom: Feature highlights */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.6 }}
        >
          <div className="border-t border-white/6 pt-7">
            {/* Feature pills */}
            <div className="grid grid-cols-3 gap-3">
              <FeaturePill
                icon={<BarChart3 className="size-3.5" />}
                label="Reconciliação"
                sublabel="Automatizada"
              />
              <FeaturePill
                icon={<Shield className="size-3.5" />}
                label="Compliance"
                sublabel="Garantido"
              />
              <FeaturePill
                icon={<FileCheck className="size-3.5" />}
                label="Auditoria"
                sublabel="Completa"
              />
            </div>
            
            {/* Stats */}
            <div className="mt-5 flex items-center gap-6">
              <div>
                <p className="text-white/70 text-[18px] font-bold tracking-tight">98.7%</p>
                <p className="text-white/30 text-[11px] mt-0.5">Taxa de reconciliação</p>
              </div>
              <div className="w-px h-8 bg-white/6" />
              <div>
                <p className="text-white/70 text-[18px] font-bold tracking-tight">2.4k</p>
                <p className="text-white/30 text-[11px] mt-0.5">Contas processadas/mês</p>
              </div>
              <div className="w-px h-8 bg-white/6" />
              <div>
                <p className="text-white/70 text-[18px] font-bold tracking-tight">4 min</p>
                <p className="text-white/30 text-[11px] mt-0.5">Tempo médio de análise</p>
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      {/* CSS Animations */}
      <style>{`
        @keyframes float-orb-1 {
          0%, 100% { transform: translate(0, 0) scale(1); }
          33% { transform: translate(-25px, 18px) scale(1.04); }
          66% { transform: translate(18px, -12px) scale(0.96); }
        }
        @keyframes float-orb-2 {
          0%, 100% { transform: translate(0, 0) scale(1); }
          33% { transform: translate(22px, -18px) scale(1.06); }
          66% { transform: translate(-12px, 22px) scale(0.94); }
        }
        @keyframes float-orb-3 {
          0%, 100% { transform: translate(0, 0) scale(1); }
          50% { transform: translate(12px, 8px) scale(1.08); }
        }
      `}</style>
    </div>
  );
}

function FeaturePill({
  icon,
  label,
  sublabel,
}: {
  icon: React.ReactNode;
  label: string;
  sublabel: string;
}) {
  return (
    <div className="flex items-center gap-2.5 rounded-lg bg-white/4 border border-white/6 px-3 py-2.5">
      <div className="text-[#60A5FA]/80">{icon}</div>
      <div>
        <p className="text-white/70 text-[12px] font-medium leading-none">{label}</p>
        <p className="text-white/30 text-2.5 mt-1 leading-none">{sublabel}</p>
      </div>
    </div>
  );
}
